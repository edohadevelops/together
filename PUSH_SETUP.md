# Push notifications setup (one time)

1. Supabase dashboard -> Edge Functions -> create function `send-reminders`, paste `supabase/functions/send-reminders/index.ts`, Deploy.
2. Edge Functions -> Secrets, add:
   - VAPID_PUBLIC_KEY  (the public key in src/push.js)
   - VAPID_PRIVATE_KEY (given privately, never committed)
   - VAPID_SUBJECT     (mailto:your-email)
3. SQL Editor -> paste `supabase/reminders_cron.sql` -> Run (schedules 8 AM and 6 PM Central).
4. On each iPhone: open Together from the Home Screen icon -> Settings -> Enable Due Date Notifications -> Allow.
   A test notification arrives within a minute.
