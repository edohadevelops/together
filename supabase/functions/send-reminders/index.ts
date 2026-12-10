// Supabase Edge Function: sends Web Push reminders for due tasks.
// Called by pg_cron (morning and evening) and by the in-app "Send test" button.
import webpush from "npm:web-push@3.6.7";

const URL_ = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const H = { apikey: SERVICE, Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json" };

webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") || "mailto:you@example.com",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

async function get(key: string) {
  const r = await fetch(`${URL_}/rest/v1/together_data?key=eq.${key}&select=value`, { headers: H });
  const d = await r.json();
  return Array.isArray(d) && d.length ? JSON.parse(d[0].value) : null;
}
async function put(key: string, value: unknown) {
  await fetch(`${URL_}/rest/v1/together_data`, {
    method: "POST",
    headers: { ...H, Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ key, value: JSON.stringify(value), updated_at: new Date().toISOString() }),
  });
}
function todayIn(tz: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(new Date()); // YYYY-MM-DD
}
function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b + "T00:00:00Z") - Date.parse(a + "T00:00:00Z")) / 86400000);
}

Deno.serve(async (req) => {
  const u = new URL(req.url);
  const test = u.searchParams.get("test") === "1";
  const onlyUser = u.searchParams.get("user");
  const evening = u.searchParams.get("mode") === "evening";
  const tasks: any[] = (await get("tasks")) || [];
  const out: Record<string, unknown> = {};

  for (const user of ["A", "B"]) {
    if (onlyUser && onlyUser !== user) continue;
    const subs: any[] = (await get(`push_subs_${user}`)) || [];
    if (!subs.length) continue;
    const alive: any[] = [];
    let sent = 0;

    for (const s of subs) {
      const today = todayIn(s.tz || "America/Chicago");
      let title = "Together ♡";
      let body = "";
      if (test) {
        body = "Notifications are working. You'll get reminders even when the app is closed.";
      } else {
        const mine = tasks.filter((t) => !t.done && t.dueDate && (t.assignee === user || t.assignee === "both"));
        const rows = mine.map((t) => ({ t, n: daysBetween(today, t.dueDate) }));
        const overdue = rows.filter((r) => r.n < 0);
        const dueToday = rows.filter((r) => r.n === 0);
        const tomorrow = rows.filter((r) => r.n === 1);
        const parts: string[] = [];
        if (dueToday.length) parts.push(`Due today: ${dueToday.map((r) => r.t.title).slice(0, 3).join(", ")}${dueToday.length > 3 ? ` +${dueToday.length - 3}` : ""}`);
        if (overdue.length) parts.push(`Overdue (${overdue.length}): ${overdue.map((r) => r.t.title).slice(0, 2).join(", ")}${overdue.length > 2 ? "…" : ""}`);
        if (!evening && tomorrow.length) parts.push(`Tomorrow: ${tomorrow.map((r) => r.t.title).slice(0, 3).join(", ")}`);
        if (!parts.length) { alive.push(s); continue; }
        title = evening ? "Together · tonight" : "Together · today";
        body = parts.join("\n");
      }
      try {
        await webpush.sendNotification(s, JSON.stringify({ title, body, tag: test ? "test" : evening ? "evening" : "morning", url: "/" }));
        alive.push(s); sent++;
      } catch (e: any) {
        // 404/410 = the phone unsubscribed or the app was removed; drop it
        if (e?.statusCode !== 404 && e?.statusCode !== 410) alive.push(s);
      }
    }
    if (alive.length !== subs.length) await put(`push_subs_${user}`, alive);
    out[user] = { devices: subs.length, sent };
  }
  return new Response(JSON.stringify({ ok: true, ...out }), { headers: { "Content-Type": "application/json" } });
});
