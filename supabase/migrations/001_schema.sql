-- Campus Lost & Found: schema, security rules (RLS), storage. Run once in Supabase > SQL Editor.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);
create function public.is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as
$$ begin
  insert into profiles (id, display_name) values (new.id, coalesce(nullif(left(new.raw_user_meta_data->>'display_name',80),''), split_part(new.email,'@',1)));
  return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  report_type text not null check (report_type in ('lost','found')),
  title text not null check (char_length(title) between 3 and 100),
  description text not null check (char_length(description) between 5 and 1000),
  category text not null check (category in ('Phone','Wallet','Keys','Bag','Clothing','Books','ID Card','Electronics','Other')),
  location text not null check (char_length(location) between 2 and 100),
  event_date date not null check (event_date <= current_date),
  image_path text,
  private_details text,   -- identifying details: owner + staff only, never public
  kept_at text,           -- where a found item is stored: staff only
  status text not null default 'submitted' check (status in ('submitted','under_review','possible_match','claim_requested','verified','returned','closed')),
  is_demo boolean not null default false,  -- delete demo data: delete from items where is_demo;
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on items (report_type, status, created_at desc);
create index on items (category); create index on items (user_id);

-- Public-safe view (no private_details / kept_at / user_id)
create view public.public_items as
  select id, report_type, title, description, category, location, event_date, image_path, status, is_demo, created_at
  from items where status <> 'closed';
grant select on public.public_items to anon, authenticated;

create table public.claims (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items(id) on delete cascade,
  claimant_id uuid not null references profiles(id) on delete cascade,
  answers jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected','more_info')),
  staff_message text, reviewed_by uuid references profiles(id), reviewed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (item_id, claimant_id)
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  message text not null, link text, read boolean not null default false,
  created_at timestamptz not null default now()
);
create index on notifications (user_id, read, created_at desc);
create table public.admin_notes (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items(id) on delete cascade,
  author_id uuid not null references profiles(id), note text not null,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security; alter table items enable row level security;
alter table claims enable row level security; alter table notifications enable row level security;
alter table admin_notes enable row level security;

create policy "own profile or admin read" on profiles for select using (id = auth.uid() or is_admin());
create policy "edit own profile" on profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy "owner or admin read items" on items for select using (user_id = auth.uid() or is_admin());
create policy "create own items" on items for insert with check (user_id = auth.uid() and status = 'submitted' and not is_demo);
create policy "owner edits own items" on items for update using (user_id = auth.uid() and status in ('submitted','under_review')) with check (user_id = auth.uid());
create policy "admin manages items" on items for all using (is_admin()) with check (is_admin());

create policy "claimant or admin read claims" on claims for select using (claimant_id = auth.uid() or is_admin());
create policy "create own claim" on claims for insert with check (claimant_id = auth.uid() and status = 'pending'
  and exists (select 1 from items i where i.id = item_id and i.report_type = 'found' and i.user_id <> auth.uid() and i.status not in ('returned','closed')));
create policy "admin reviews claims" on claims for update using (is_admin()) with check (is_admin());

create policy "read own notifications" on notifications for select using (user_id = auth.uid());
create policy "mark own notifications read" on notifications for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "admin notes: admin only" on admin_notes for all using (is_admin()) with check (is_admin());

-- Block privilege escalation: role can only change from the SQL Editor (no logged-in user) or by an admin.
create function public.protect_role() returns trigger language plpgsql as
$$ begin
  if new.role is distinct from old.role and auth.uid() is not null and not is_admin() then raise exception 'Not allowed'; end if;
  return new; end $$;
create trigger protect_role before update on profiles for each row execute function protect_role();
create function public.touch() returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger t_items before update on items for each row execute function touch();
create trigger t_claims before update on claims for each row execute function touch();

-- Notifications are written by database triggers, so users cannot fake them.
create function public.notify_claim_new() returns trigger language plpgsql security definer set search_path = public as
$$ declare o uuid; begin
  select user_id into o from items where id = new.item_id;
  insert into notifications (user_id, message, link) values (o, 'Someone submitted a claim on your found item. Staff will review it.', '/my-reports');
  insert into notifications (user_id, message, link) select id, 'New claim waiting for review.', '/admin' from profiles where role = 'admin';
  update items set status = 'claim_requested' where id = new.item_id and status in ('submitted','under_review','possible_match');
  return new; end $$;
create trigger claim_new after insert on claims for each row execute function notify_claim_new();
create function public.notify_claim_review() returns trigger language plpgsql security definer set search_path = public as
$$ begin
  if new.status is distinct from old.status then
    insert into notifications (user_id, message, link) values (new.claimant_id,
      case new.status when 'approved' then 'Your claim was approved. Check your claim for collection instructions.'
        when 'rejected' then 'Your claim was not approved.' when 'more_info' then 'Staff need more information about your claim.' else 'Your claim was updated.' end, '/my-reports');
  end if; return new; end $$;
create trigger claim_review after update on claims for each row execute function notify_claim_review();
create function public.notify_item_status() returns trigger language plpgsql security definer set search_path = public as
$$ begin
  if new.status is distinct from old.status then
    insert into notifications (user_id, message, link) values (new.user_id,
      'Your report "' || new.title || '" is now: ' || replace(initcap(replace(new.status,'_',' ')), 'Possible Match','Possible Match'), '/my-reports');
  end if; return new; end $$;
create trigger item_status after update on items for each row execute function notify_item_status();

-- Possible-match suggestions: same category, similar title words, dates within 14 days, opposite type.
create function public.possible_matches(p_item uuid) returns table (id uuid, title text, location text, event_date date, score int)
language sql stable security definer set search_path = public as $$
  select o.id, o.title, o.location, o.event_date,
    (3 + (case when similarity(o.title, s.title) > 0.2 then 3 else 0 end)
       + (case when lower(o.location) = lower(s.location) then 2 else 0 end)
       + (case when abs(o.event_date - s.event_date) <= 3 then 2 else 0 end))::int as score
  from items s join items o on o.category = s.category and o.report_type <> s.report_type
  where s.id = p_item and (s.user_id = auth.uid() or is_admin())
    and o.status not in ('returned','closed') and abs(o.event_date - s.event_date) <= 14
  order by score desc limit 5 $$;
create extension if not exists pg_trgm;

-- Photos: public bucket (anyone can view); only logged-in users upload to their own folder.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('item-photos','item-photos', true, 5242880, array['image/jpeg','image/png','image/webp']) on conflict do nothing;
create policy "upload to own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'item-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "delete own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'item-photos' and ((storage.foldername(name))[1] = auth.uid()::text or is_admin()));
