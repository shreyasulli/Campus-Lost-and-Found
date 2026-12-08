-- Run this whole file once in Supabase: SQL Editor > New query > Run.
create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text,
  role text not null default 'student' check (role in ('student','staff'))
);
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function is_staff() returns boolean language sql security definer set search_path = public stable as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'staff');
$$;

create table items (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('lost','found')),
  title text not null,
  description text,
  category text not null,
  event_date date not null,
  location text not null,
  image_url text,
  status text not null default 'submitted' check (status in ('submitted','under_review','claim_requested','returned')),
  reporter_id uuid references auth.users,
  created_at timestamptz default now()
);
create table claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items on delete cascade,
  claimant_id uuid not null references auth.users,
  details text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table items enable row level security;
alter table claims enable row level security;

create policy "own profile" on profiles for select using (id = auth.uid() or is_staff());
create policy "items are public" on items for select using (true);
create policy "report items" on items for insert with check (
  (type = 'found' and reporter_id is null) or reporter_id = auth.uid());
create policy "staff update items" on items for update using (is_staff());
-- Staff-only delete, used for spam, fake or duplicate listings.
create policy "staff delete items" on items for delete using (is_staff());
create policy "claim own" on claims for insert with check (claimant_id = auth.uid());
create policy "see own claims" on claims for select using (claimant_id = auth.uid() or is_staff());
create policy "staff update claims" on claims for update using (is_staff());

insert into storage.buckets (id, name, public) values ('item-images','item-images', true);
create policy "photos readable" on storage.objects for select using (bucket_id = 'item-images');
create policy "photos uploadable" on storage.objects for insert with check (bucket_id = 'item-images');

-- Make someone staff (after they register):
-- update profiles set role = 'staff' where id = (select id from auth.users where email = 'staff@college.edu');

-- Optional sample data
insert into items (type,title,description,category,event_date,location,status) values
 ('lost','Blue stationery box','Blue plastic box with pens and a geometry set','Stationery',current_date-1,'Room 204','submitted'),
 ('found','Blue pencil case','Blue box with pens and compass, found on a bench','Stationery',current_date,'Room 204 corridor','returned'),
 ('found','Black water bottle','Steel bottle with a sticker','Other',current_date,'Canteen','under_review');

-- ---------------------------------------------------------------
-- Upgrading an older copy of this project? Run only this block once,
-- then skip the rest of the file.
-- ---------------------------------------------------------------
-- alter table items drop constraint items_status_check;
-- alter table items add constraint items_status_check
--   check (status in ('submitted','under_review','claim_requested','returned'));
-- update items set status = 'submitted' where status = 'open';
-- update items set status = 'claim_requested' where status = 'claimed';
-- create policy "staff delete items" on items for delete using (is_staff());

-- Password recovery by name + 6-digit PIN (no email). Only the server can read/write this table.
create table if not exists recovery (
  email text primary key,
  user_id uuid not null references auth.users on delete cascade,
  pin_hash text not null,
  attempts int not null default 0
);
alter table recovery enable row level security; -- no policies on purpose: blocked for the public key
