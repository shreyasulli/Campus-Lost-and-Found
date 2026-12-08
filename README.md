# Campus Lost & Found — setup
0. IMPORTANT: Supabase > Authentication > Providers > Email > turn OFF "Confirm email". Sign-up uses first name + last name + password (no real email needed). Password reset is done by staff in Supabase > Authentication > Users.

1. Create a free project at supabase.com.
2. Supabase > SQL Editor: paste and run `supabase/migrations/001_schema.sql` (creates tables, security rules, photo bucket). Optional: run `002_demo_data.sql` after your first sign-up.
3. Supabase > Project Settings > API: copy the URL and anon key into a file named `.env.local` (copy `.env.example`).
4. Install Node.js, open this folder in a terminal, run `npm install` then `npm run dev`, visit http://localhost:3000.
5. First admin: sign up on the site, then in SQL Editor run: `update profiles set role='admin' where id=(select id from auth.users where email='YOU@example.com');`
   (Only the SQL Editor can do this; the website cannot, by design.)
6. Deploy: push to GitHub, import in Vercel, add the same two environment variables.
7. Backup: Supabase > Database > Backups, or Table Editor > Export as CSV.
