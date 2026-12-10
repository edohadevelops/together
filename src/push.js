// Web Push: lets Together notify phones even when the app is closed.
// The matching server side is supabase/functions/send-reminders.
const VAPID_PUBLIC = "BAUS6XbZPgp8GDEyRVtYgqpdje7yMtnIdMM8l1L1TSXim2aL2pxws93MrTJMGkTNKIuf9crbtExQYWBvmOEWlA8";
const FN_URL = "https://sonbphyeomzzcdyuiotl.supabase.co/functions/v1/send-reminders";

function b64ToU8(b64) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function pushSupported() {
  return typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
}

// Must be called from a tap. Returns "granted", "denied", "unsupported" or "error".
export async function enablePush(user, dbGet, dbSet) {
  if (!pushSupported()) return "unsupported";
  try {
    const perm = await Notification.requestPermission();
    if (perm !== "granted") return perm;
    await navigator.serviceWorker.register("/sw.js");
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(VAPID_PUBLIC) });
    const j = sub.toJSON();
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Chicago";
    const key = "push_subs_" + user;
    const list = ((await dbGet(key)) || []).filter((s) => s.endpoint !== j.endpoint);
    list.push({ endpoint: j.endpoint, keys: j.keys, tz, added: new Date().toISOString() });
    await dbSet(key, list);
    try { localStorage.setItem("together_push_on", "1"); } catch { /* ignore */ }
    return "granted";
  } catch (e) {
    console.warn("Push setup failed", e);
    return "error";
  }
}

// True when this device already has a live push subscription.
export async function pushActive() {
  try {
    if (!pushSupported() || Notification.permission !== "granted") return false;
    const reg = await navigator.serviceWorker.getRegistration("/sw.js");
    return !!(reg && (await reg.pushManager.getSubscription()));
  } catch { return false; }
}

// Asks the server to send a test push to this user's phones right now.
export async function pushTest(user, anonKey) {
  try {
    const r = await fetch(FN_URL + "?test=1&user=" + user, { headers: { apikey: anonKey, Authorization: "Bearer " + anonKey } });
    return r.ok;
  } catch { return false; }
}
