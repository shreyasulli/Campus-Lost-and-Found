# Campus Lost & Found Portal
Next.js + TypeScript + Tailwind + Supabase (database, login, photo storage).

## Setup (about 15 minutes)
1. Create a free project at supabase.com.
2. Supabase > SQL Editor > paste `supabase/schema.sql` > Run. (Includes 3 sample reports.)
3. Supabase > Authentication > Providers > Email: turn "Confirm email" off while testing.
4. Copy `.env.example` to `.env.local`, then paste your Project URL and anon key (Project Settings > API).
5. Run `npm install` then `npm run dev` and open http://localhost:3000
6. Register on the site, then make yourself staff by running this in the SQL Editor:
   `update profiles set role = 'staff' where id = (select id from auth.users where email = 'YOUR_EMAIL');`

## Try the full flow
Register a student > report a lost item > (log out) report a found item > open the found item > send a claim >
log in as staff > /admin > approve > Mark as returned.

## Deploy
Push to GitHub, import in Vercel, add the two environment variables.

## Next steps
Email alerts for new claims, a "my reports" page, staff delete/edit of reports.
