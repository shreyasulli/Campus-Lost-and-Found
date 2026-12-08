# Campus Lost & Found Portal
Next.js + TypeScript + Tailwind + Supabase (database, login, photo storage).

## Setup (about 15 minutes)
1. Create a free project at supabase.com.
2. Supabase > SQL Editor > paste `supabase/schema.sql` > Run. (Includes 3 sample reports.)
   Already ran an older version? Run only the commented "Upgrading an older copy" block near the bottom.
3. Copy `.env.example` to `.env.local` and fill in the Project URL, anon key and service_role key (Project Settings > API).
4. `npm install` then `npm run dev`, open http://localhost:3000

## Pages
| Page | Who | What it does |
| --- | --- | --- |
| `/` | everyone | Hero, search, Lost/Found + category filters, item cards |
| `/guide` | everyone | Visual guide: the four steps, the status line, who does what |
| `/report` | students | Report a lost or found item, with photo |
| `/items/[id]` | everyone | Item detail, possible matches, private claim form |
| `/login` | students | Sign up / log in with first name, last name, password |
| `/admin` | staff only | Staff Portal — the five tools below |

The top bar holds only **Guide**, **Staff** (staff accounts only) and **Log in / Log out**. The two report
actions live on the home page and in the guide, so the bar stays short.

## Staff Portal (five tools, nothing else)
1. **Pending claims** — each claim beside the claimant's private identifying answers (hidden from regular
   users by row-level security), with **Approve** and **Reject**. Approving moves the item to Claim Requested;
   rejecting sends it back to Under Review.
2. **All reports** — every lost and found listing in one table, with a search box and a status filter.
3. **Status updater** — a dropdown on each row: Submitted → Under Review → Claim Requested → Returned.
4. **Mark as returned** — one click to close an item out after the physical handover at the May I Help You? desk.
5. **Delete** — staff-only, behind a confirmation prompt, for spam, fake or duplicate listings.

Status values live in `lib/status.ts`, so labels and badge colours change in one place.

## How login works
Students sign up with first name, last name, password and a 6-digit recovery PIN. No email, no verification.
Forgot password: first name + last name + PIN + new password. After 5 wrong PINs the account locks and staff must reset it
(Supabase > Authentication > Users > pick user > Send/Update password).
Two students with the same name: the second adds a middle initial to their last name.

## Make someone staff
Register on the site, then in the SQL Editor:
`update profiles set role = 'staff' where full_name = 'First Last';`

## Try the full flow
Register > report lost item > log out > report found item > open it > send claim > log in as staff > Staff tab >
approve the claim (item becomes Claim Requested) > Mark as returned. Open `/guide` to see the same flow drawn out.

## Deploy
Push to GitHub, import in Vercel, add the three environment variables.
