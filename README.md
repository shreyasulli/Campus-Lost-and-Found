# Campus Lost & Found Portal
Next.js + TypeScript + Tailwind + Supabase (database, login, photo storage).

## Setup (about 15 minutes)
1. Create a free project at supabase.com.
2. Supabase > SQL Editor > paste `supabase/schema.sql` > Run. (Includes 3 sample reports.)
   If you already ran an older version, run only the last block ("Password recovery...").
3. Copy `.env.example` to `.env.local` and fill in the Project URL, anon key and service_role key (Project Settings > API).
4. `npm install` then `npm run dev`, open http://localhost:3000

## How login works
Students sign up with first name, last name, password and a 6-digit recovery PIN. No email, no verification.
Forgot password: first name + last name + PIN + new password. After 5 wrong PINs the account locks and staff must reset it
(Supabase > Authentication > Users > pick user > Send/Update password).
Two students with the same name: the second adds a middle initial to their last name.

## Make someone staff
Register on the site, then in the SQL Editor:
`update profiles set role = 'staff' where full_name = 'First Last';`

## Try the full flow
Register > report lost item > log out > report found item > open it > send claim > log in as staff > /admin > approve > Mark as returned.

## Deploy
Push to GitHub, import in Vercel, add the three environment variables.
