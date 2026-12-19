-- ============================================================
-- Kalye at Kultura Radyo: Supabase schema
-- Paste this whole file into Supabase > SQL Editor and press Run.
-- It is idempotent: safe to run again on an existing database.
-- ============================================================

create extension if not exists pgcrypto;

-- ============ TABLES ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text unique not null,
  name text not null,
  role text not null default 'member' check (role in ('member','dj','admin','developer')),
  status text not null default 'active' check (status in ('active','suspended','banned')),
  bio text not null default '',
  location text not null default '',
  links text not null default '',
  color text not null default '#c2410c',
  avatar_url text,
  cover_url text,
  created_at timestamptz not null default now()
);

-- kick / ban support (admins use public.moderate_user below)
alter table public.profiles drop constraint if exists profiles_status_check;
alter table public.profiles add constraint profiles_status_check check (status in ('active','suspended','banned'));
alter table public.profiles add column if not exists kicked_until timestamptz;
alter table public.profiles add column if not exists mod_reason text not null default '';

-- emails of banned accounts: a banned person cannot sign up again with the same email
create table if not exists public.banned_emails (
  email text primary key,
  reason text not null default '',
  banned_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  pinned boolean not null default false,
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_author_idx on public.posts (author);

create table if not exists public.post_likes (
  post_id uuid references public.posts(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (post_id, user_id)
);

create table if not exists public.post_reports (
  post_id uuid references public.posts(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  reason text not null default 'Reported by member',
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  about text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  group_id uuid references public.groups(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (group_id, user_id)
);

-- group discussions: messages members post inside a group they joined
create table if not exists public.group_posts (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  author uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists group_posts_group_idx on public.group_posts (group_id, created_at desc);
create index if not exists group_posts_author_idx on public.group_posts (author, created_at desc);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text not null default 'Gig',
  event_date date not null,
  event_time time not null default '20:00',
  place text not null,
  about text not null default '',
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists events_date_idx on public.events (event_date);

create table if not exists public.event_rsvps (
  event_id uuid references public.events(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  primary key (event_id, user_id)
);

-- station partners (managed by admins in the control room)
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 80),
  kind text not null default 'community' check (kind in ('community','media','venue','sponsor','program')),
  about text not null default '' check (char_length(about) <= 280),
  url text not null default '' check (url = '' or (char_length(url) <= 200 and url ~* '^https?://')),
  logo_url text check (logo_url is null or char_length(logo_url) <= 600),
  featured boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists partners_featured_idx on public.partners (featured desc, created_at desc);

-- single-row station settings
create table if not exists public.station (
  id int primary key default 1 check (id = 1),
  live boolean not null default false,
  live_by text not null default '',
  bitrate text not null default '192',
  mount text not null default '',
  autodj boolean not null default true,
  spam_filter boolean not null default true,
  block_links boolean not null default true,
  signup_check boolean not null default true,
  blocked_words text not null default E'free followers\nbuy now\ncrypto giveaway',
  access_expires_at timestamptz not null default (now() + interval '3 months'),
  access_amount int not null default 3,
  access_unit text not null default 'months',
  access_updated_at timestamptz not null default now(),
  constraint station_access_term_check check (
    (access_unit = 'months' and access_amount between 1 and 60)
    or (access_unit = 'days' and access_amount between 1 and 365)
  )
);
-- Make sure an older profiles table also accepts the developer role.
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('member','dj','admin','developer'));
-- Remove the station guard trigger before migrating columns so the previous
-- version of the function cannot run while access_months is being renamed.
drop trigger if exists guard_station on public.station;
-- Add / migrate the access-term columns on an existing station table (safe to re-run).
-- Older installs stored access_months (months only); rename it to access_amount and
-- add access_unit ('days' or 'months') while keeping the saved expiry date.
do $$
begin
  if exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'station' and column_name = 'access_months')
     and not exists (select 1 from information_schema.columns
              where table_schema = 'public' and table_name = 'station' and column_name = 'access_amount') then
    alter table public.station rename column access_months to access_amount;
  end if;
end $$;
alter table public.station add column if not exists access_expires_at timestamptz;
alter table public.station add column if not exists access_amount int;
alter table public.station add column if not exists access_unit text;
alter table public.station add column if not exists access_updated_at timestamptz;
update public.station set access_amount = 3 where access_amount is null;
update public.station set access_unit = 'months' where access_unit is null;
update public.station
   set access_expires_at = now() + make_interval(months => least(greatest(access_amount, 1), 60))
 where access_expires_at is null;
update public.station set access_updated_at = now() where access_updated_at is null;
update public.station set access_amount = 1 where access_amount < 1;
update public.station set access_amount = 60 where access_unit = 'months' and access_amount > 60;
update public.station set access_amount = 365 where access_unit = 'days' and access_amount > 365;
alter table public.station alter column access_amount set default 3;
alter table public.station alter column access_amount set not null;
alter table public.station alter column access_unit set default 'months';
alter table public.station alter column access_unit set not null;
alter table public.station alter column access_expires_at set default (now() + interval '3 months');
alter table public.station alter column access_expires_at set not null;
alter table public.station alter column access_updated_at set default now();
alter table public.station alter column access_updated_at set not null;
alter table public.station drop constraint if exists station_access_months_check;
alter table public.station drop constraint if exists station_access_amount_check;
alter table public.station drop constraint if exists station_access_unit_check;
alter table public.station drop constraint if exists station_access_term_check;
alter table public.station add constraint station_access_term_check check (
  (access_unit = 'months' and access_amount between 1 and 60)
  or (access_unit = 'days' and access_amount between 1 and 365)
);
insert into public.station (id) values (1) on conflict (id) do nothing;

-- ============ HELPERS ============
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles
   where id = auth.uid() and status = 'active' and (kicked_until is null or kicked_until <= now())
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() in ('admin','developer'), false)
$$;

create or replace function public.is_developer() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(public.my_role() = 'developer', false)
$$;

-- True while the station access term is running. The developer is never locked out,
-- so they can still sign in and reactivate the system when the term has ended.
create or replace function public.system_active() returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_developer()
    or coalesce((select access_expires_at is null or access_expires_at > now()
                   from public.station where id = 1), true)
$$;

-- Create a profile whenever someone signs up (trigger on auth.users).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  base text; h text; n int := 0;
  display text;
  colors text[] := array['#c2410c','#0f766e','#6d28d9','#be123c','#1d4ed8','#4d7c0f','#a16207'];
begin
  display := left(btrim(coalesce(nullif(new.raw_user_meta_data->>'name',''), split_part(new.email,'@',1), 'Member')), 40);
  if display = '' then display := 'Member'; end if;
  base := lower(regexp_replace(coalesce(nullif(new.raw_user_meta_data->>'name',''), split_part(new.email,'@',1), 'user'), '[^a-zA-Z0-9]', '', 'g'));
  if base = '' then base := 'user'; end if;
  base := left(base, 16); h := base;
  while exists (select 1 from public.profiles where handle = h) loop
    n := n + 1; h := base || n;
  end loop;
  insert into public.profiles (id, handle, name, color, status, mod_reason)
  values (new.id, h, display, colors[1 + floor(random()*7)::int],
          case when exists (select 1 from public.banned_emails where email = lower(new.email)) then 'banned' else 'active' end,
          coalesce((select reason from public.banned_emails where email = lower(new.email)), ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Self-healing fallback: lets a signed-in user create their own profile
-- if the signup trigger was missing when the account was created.
create or replace function public.ensure_profile() returns void
language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  base text; h text; n int := 0;
  display text;
  colors text[] := array['#c2410c','#0f766e','#6d28d9','#be123c','#1d4ed8','#4d7c0f','#a16207'];
begin
  if uid is null then raise exception 'Not authenticated'; end if;
  if exists (select 1 from public.profiles where id = uid) then return; end if;
  select left(btrim(coalesce(nullif(raw_user_meta_data->>'name',''), split_part(email,'@',1), 'Member')), 40),
         lower(regexp_replace(coalesce(nullif(raw_user_meta_data->>'name',''), split_part(email,'@',1), 'user'), '[^a-zA-Z0-9]', '', 'g'))
    into display, base
    from auth.users where id = uid;
  if display is null or display = '' then display := 'Member'; end if;
  if base is null or base = '' then base := 'user'; end if;
  base := left(base, 16); h := base;
  while exists (select 1 from public.profiles where handle = h) loop
    n := n + 1; h := base || n;
  end loop;
  insert into public.profiles (id, handle, name, color, status, mod_reason)
  values (uid, h, display, colors[1 + floor(random()*7)::int],
          case when exists (select 1 from public.banned_emails b join auth.users u on lower(u.email) = b.email where u.id = uid) then 'banned' else 'active' end,
          '')
  on conflict (id) do nothing;
end $$;

-- Profile guard: members edit only their own details; admins manage non-developer
-- accounts; only the developer can assign or touch developer accounts; nobody can
-- change their own role.
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.name := btrim(coalesce(new.name, ''));
  if new.name = '' then raise exception 'Display name is required.'; end if;
  if char_length(new.name) > 40 then raise exception 'Display name is too long.'; end if;
  if char_length(coalesce(new.bio, '')) > 240 then raise exception 'Bio is too long.'; end if;
  if char_length(coalesce(new.location, '')) > 60 then raise exception 'Location is too long.'; end if;
  if char_length(coalesce(new.links, '')) > 160 then raise exception 'Links are too long.'; end if;
  if tg_op = 'UPDATE' and auth.uid() is not null then
    if new.id <> old.id or new.handle <> old.handle then
      raise exception 'Not allowed';
    end if;
    if old.role = 'developer' and not public.is_developer() then
      raise exception 'Only a developer can modify a developer account.';
    end if;
    if new.role <> old.role then
      if old.id = auth.uid() then
        raise exception 'You cannot change your own role.';
      end if;
      if not public.is_admin() then
        raise exception 'Not allowed';
      end if;
      if new.role = 'developer' and not public.is_developer() then
        raise exception 'Only a developer can assign the developer role.';
      end if;
    end if;
    if (new.kicked_until is distinct from old.kicked_until or new.mod_reason is distinct from old.mod_reason)
       and not public.is_admin() then
      raise exception 'Not allowed';
    end if;
    if new.status <> old.status then
      if not public.is_admin() then
        raise exception 'Not allowed';
      end if;
      if old.id = auth.uid() then
        raise exception 'You cannot suspend your own account.';
      end if;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before insert or update on public.profiles
  for each row execute function public.guard_profile();

-- Server-side spam rules and rate limit (cannot be bypassed from the browser).
create or replace function public.check_post() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text; cnt int; w text; s public.station%rowtype;
begin
  r := public.my_role();
  if r is null then raise exception 'Your account cannot post.'; end if;
  if not public.system_active() then
    raise exception 'The station is paused until the developer reactivates it.';
  end if;
  if new.author <> auth.uid() then raise exception 'Not allowed'; end if;
  new.body := btrim(new.body);
  select count(*) into cnt from public.posts where author = new.author and created_at > now() - interval '1 minute';
  if cnt >= 3 then raise exception 'Slow down. Try again in a minute.'; end if;
  new.hidden := false;
  if r = 'member' then new.pinned := false; end if;
  select * into s from public.station where id = 1;
  if r = 'member' then
    if coalesce(s.spam_filter, true) then
      foreach w in array string_to_array(lower(coalesce(s.blocked_words, '')), E'\n') loop
        if btrim(w) <> '' and position(btrim(w) in lower(new.body)) > 0 then
          raise exception 'This post looks like spam and was not published.';
        end if;
      end loop;
    end if;
    if coalesce(s.block_links, true) and new.body ~* '(https?://|www\.)'
       and (select count(*) from public.posts where author = new.author) < 3 then
      raise exception 'New members cannot post links yet.';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists check_post on public.posts;
create trigger check_post before insert on public.posts
  for each row execute function public.check_post();

-- Group discussions: only members of the group can post, with the same spam
-- filter, new-member link rule, and rate limit as the community feed.
create or replace function public.check_group_post() returns trigger
language plpgsql security definer set search_path = public as $$
declare r text; cnt int; w text; s public.station%rowtype;
begin
  r := public.my_role();
  if r is null then raise exception 'Your account cannot post.'; end if;
  if not public.system_active() then
    raise exception 'The station is paused until the developer reactivates it.';
  end if;
  if new.author <> auth.uid() then raise exception 'Not allowed'; end if;
  if not exists (select 1 from public.group_members where group_id = new.group_id and user_id = new.author) then
    raise exception 'Join this group before posting.';
  end if;
  new.body := btrim(new.body);
  if char_length(new.body) < 1 then raise exception 'Write something first.'; end if;
  select count(*) into cnt from public.group_posts where author = new.author and created_at > now() - interval '1 minute';
  if cnt >= 5 then raise exception 'Slow down. Try again in a minute.'; end if;
  select * into s from public.station where id = 1;
  if r = 'member' then
    if coalesce(s.spam_filter, true) then
      foreach w in array string_to_array(lower(coalesce(s.blocked_words, '')), E'\n') loop
        if btrim(w) <> '' and position(btrim(w) in lower(new.body)) > 0 then
          raise exception 'This post looks like spam and was not published.';
        end if;
      end loop;
    end if;
    if coalesce(s.block_links, true) and new.body ~* '(https?://|www\.)'
       and ((select count(*) from public.posts where author = new.author)
            + (select count(*) from public.group_posts where author = new.author)) < 3 then
      raise exception 'New members cannot post links yet.';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists check_group_post on public.group_posts;
create trigger check_group_post before insert on public.group_posts
  for each row execute function public.check_group_post();

-- Two reports hide a post until an admin reviews it.
create or replace function public.after_report() returns trigger
language plpgsql security definer set search_path = public as $$
declare post_author uuid;
begin
  select author into post_author from public.posts where id = new.post_id;
  if post_author = new.user_id then
    raise exception 'You cannot report your own post.';
  end if;
  update public.posts set hidden = true
  where id = new.post_id
    and (select count(*) from public.post_reports where post_id = new.post_id) >= 2;
  return new;
end $$;

drop trigger if exists after_report on public.post_reports;
create trigger after_report after insert on public.post_reports
  for each row execute function public.after_report();

-- DJs, admins, and the developer go live / return to AutoDJ.
create or replace function public.set_live(p_live boolean) returns void
language plpgsql security definer set search_path = public as $$
declare r text; n text;
begin
  r := public.my_role();
  if r is null or r not in ('dj','admin','developer') then raise exception 'Only DJs and admins can go live.'; end if;
  if not public.system_active() then
    raise exception 'The station is paused until the developer reactivates it.';
  end if;
  select name into n from public.profiles where id = auth.uid();
  update public.station set live = p_live, live_by = case when p_live then coalesce(n, '') else '' end where id = 1;
end $$;

-- Station guard: only the developer can touch the access-term fields, and the
-- station is read-only for everyone else while the term has expired.
create or replace function public.guard_station() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_developer() then
    if new.access_expires_at is distinct from old.access_expires_at
       or new.access_amount is distinct from old.access_amount
       or new.access_unit is distinct from old.access_unit
       or new.access_updated_at is distinct from old.access_updated_at then
      raise exception 'Only the developer can change the access term.';
    end if;
    if not public.system_active() then
      raise exception 'The station is paused until the developer reactivates it.';
    end if;
  end if;
  if new.access_unit is null or new.access_unit not in ('days','months') then
    raise exception 'Access term unit must be days or months.';
  end if;
  if new.access_amount is null or new.access_amount < 1
     or (new.access_unit = 'months' and new.access_amount > 60)
     or (new.access_unit = 'days' and new.access_amount > 365) then
    raise exception 'Access term must be 1 to 60 months or 1 to 365 days.';
  end if;
  if new.access_expires_at is null then
    raise exception 'An access expiry date is required.';
  end if;
  return new;
end $$;

drop trigger if exists guard_station on public.station;
create trigger guard_station before update on public.station
  for each row execute function public.guard_station();

-- Developer-only: restart the access term from right now for p_amount days or
-- months (p_unit = 'days' or 'months'). Pressing the button again while the
-- term is still active restarts it from now. Limits: 1-365 days, 1-60 months.
drop function if exists public.set_access_term(integer);
create or replace function public.set_access_term(p_amount integer, p_unit text default 'months') returns timestamptz
language plpgsql security definer set search_path = public as $$
declare
  a integer := p_amount;
  u text := lower(coalesce(nullif(trim(p_unit), ''), 'months'));
  expires timestamptz;
begin
  if not public.is_developer() then
    raise exception 'Only the developer can change the access term.';
  end if;
  if u = 'days' then
    if a is null or a < 1 or a > 365 then
      raise exception 'Enter a whole number of days from 1 to 365.';
    end if;
    expires := now() + make_interval(days => a);
  elsif u = 'months' then
    if a is null or a < 1 or a > 60 then
      raise exception 'Enter a whole number of months from 1 to 60.';
    end if;
    expires := now() + make_interval(months => a);
  else
    raise exception 'Choose days or months for the access term.';
  end if;
  update public.station
     set access_amount = a, access_unit = u, access_expires_at = expires, access_updated_at = now()
   where id = 1;
  if not found then
    insert into public.station (id, access_amount, access_unit, access_expires_at, access_updated_at)
    values (1, a, u, expires, now());
  end if;
  return expires;
end $$;

-- ============ ROW LEVEL SECURITY ============
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_reports enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_posts enable row level security;
alter table public.events enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.partners enable row level security;
alter table public.station enable row level security;

-- Drop old policies so this file can be run again safely.
drop policy if exists "profiles readable" on public.profiles;
drop policy if exists "edit own profile" on public.profiles;
drop policy if exists "admin edits profiles" on public.profiles;
drop policy if exists "posts readable" on public.posts;
drop policy if exists "members post" on public.posts;
drop policy if exists "admin updates posts" on public.posts;
drop policy if exists "delete own or admin" on public.posts;
drop policy if exists "likes readable" on public.post_likes;
drop policy if exists "like as self" on public.post_likes;
drop policy if exists "unlike as self" on public.post_likes;
drop policy if exists "own or admin reads reports" on public.post_reports;
drop policy if exists "report as self" on public.post_reports;
drop policy if exists "admin clears reports" on public.post_reports;
drop policy if exists "groups readable" on public.groups;
drop policy if exists "admin manages groups" on public.groups;
drop policy if exists "members readable" on public.group_members;
drop policy if exists "join as self" on public.group_members;
drop policy if exists "leave as self" on public.group_members;
drop policy if exists "group posts readable" on public.group_posts;
drop policy if exists "members post in groups" on public.group_posts;
drop policy if exists "delete own or admin group posts" on public.group_posts;
drop policy if exists "events readable" on public.events;
drop policy if exists "members create events" on public.events;
drop policy if exists "delete own or admin events" on public.events;
drop policy if exists "rsvps readable" on public.event_rsvps;
drop policy if exists "rsvp as self" on public.event_rsvps;
drop policy if exists "cancel rsvp as self" on public.event_rsvps;
drop policy if exists "partners readable" on public.partners;
drop policy if exists "admin manages partners" on public.partners;
drop policy if exists "station readable" on public.station;
drop policy if exists "admin updates station" on public.station;

-- profiles (writes pause while the access term has expired)
create policy "profiles readable" on public.profiles for select using (true);
create policy "edit own profile" on public.profiles for update
  using (id = auth.uid() and public.system_active())
  with check (id = auth.uid() and public.system_active());
create policy "admin edits profiles" on public.profiles for update
  using (public.is_admin() and public.system_active())
  with check (public.is_admin() and public.system_active());

-- posts
create policy "posts readable" on public.posts for select
  using (not hidden or public.is_admin());
create policy "members post" on public.posts for insert
  with check (author = auth.uid() and public.my_role() is not null and public.system_active());
create policy "admin updates posts" on public.posts for update
  using (public.is_admin() and public.system_active())
  with check (public.is_admin() and public.system_active());
create policy "delete own or admin" on public.posts for delete
  using ((author = auth.uid() or public.is_admin()) and public.system_active());

-- likes
create policy "likes readable" on public.post_likes for select using (true);
create policy "like as self" on public.post_likes for insert
  with check (user_id = auth.uid() and public.my_role() is not null and public.system_active());
create policy "unlike as self" on public.post_likes for delete
  using (user_id = auth.uid() and public.system_active());

-- reports
create policy "own or admin reads reports" on public.post_reports for select
  using (user_id = auth.uid() or public.is_admin());
create policy "report as self" on public.post_reports for insert
  with check (user_id = auth.uid() and public.my_role() is not null and public.system_active());
create policy "admin clears reports" on public.post_reports for delete
  using (public.is_admin() and public.system_active());

-- groups
create policy "groups readable" on public.groups for select using (true);
create policy "admin manages groups" on public.groups for all
  using (public.is_admin() and public.system_active())
  with check (public.is_admin() and public.system_active());
create policy "members readable" on public.group_members for select using (true);
create policy "join as self" on public.group_members for insert
  with check (user_id = auth.uid() and public.my_role() is not null and public.system_active());
create policy "leave as self" on public.group_members for delete
  using (user_id = auth.uid() and public.system_active());

-- group discussions: anyone can read; only joined members can post; authors
-- and admins can delete, and writes pause while the access term has expired
create policy "group posts readable" on public.group_posts for select using (true);
create policy "members post in groups" on public.group_posts for insert
  with check (
    author = auth.uid()
    and public.my_role() is not null
    and public.system_active()
    and exists (
      select 1 from public.group_members gm
      where gm.group_id = group_posts.group_id and gm.user_id = auth.uid()
    )
  );
create policy "delete own or admin group posts" on public.group_posts for delete
  using ((author = auth.uid() or public.is_admin()) and public.system_active());

-- events
create policy "events readable" on public.events for select using (true);
create policy "members create events" on public.events for insert
  with check (created_by = auth.uid() and public.my_role() is not null and public.system_active());
create policy "delete own or admin events" on public.events for delete
  using ((created_by = auth.uid() or public.is_admin()) and public.system_active());
create policy "rsvps readable" on public.event_rsvps for select using (true);
create policy "rsvp as self" on public.event_rsvps for insert
  with check (user_id = auth.uid() and public.my_role() is not null and public.system_active());
create policy "cancel rsvp as self" on public.event_rsvps for delete
  using (user_id = auth.uid() and public.system_active());

-- partners
create policy "partners readable" on public.partners for select using (true);
create policy "admin manages partners" on public.partners for all
  using (public.is_admin() and public.system_active())
  with check (public.is_admin() and public.system_active());

-- station
create policy "station readable" on public.station for select using (true);
create policy "admin updates station" on public.station for update
  using (public.is_admin() and public.system_active())
  with check (public.is_admin() and public.system_active());

-- ============ KICK / BAN ============
-- kick   : removes the user from every group and blocks them for p_hours (1 to 720)
-- unkick : ends a kick early
-- ban    : permanent; removes group memberships and blocks the email from signing up again
-- unban  : restores the account and frees the email
-- Admins can act on members and DJs. Only a developer can act on admins or developers.
create or replace function public.moderate_user(p_user uuid, p_action text, p_hours integer default 24, p_reason text default '')
returns void language plpgsql security definer set search_path = public as $$
declare t public.profiles%rowtype; mail text; why text := left(btrim(coalesce(p_reason, '')), 200);
begin
  if not public.is_admin() then raise exception 'Only admins can do this.'; end if;
  if not public.system_active() then raise exception 'The station is paused until the developer reactivates it.'; end if;
  if p_user = auth.uid() then raise exception 'You cannot moderate your own account.'; end if;
  select * into t from public.profiles where id = p_user;
  if not found then raise exception 'User not found.'; end if;
  if t.role in ('admin','developer') and not public.is_developer() then
    raise exception 'Only a developer can kick or ban an admin or developer.';
  end if;
  select lower(email) into mail from auth.users where id = p_user;
  if p_action = 'kick' then
    update public.profiles set kicked_until = now() + make_interval(hours => least(greatest(coalesce(p_hours, 24), 1), 720)), mod_reason = why where id = p_user;
    delete from public.group_members where user_id = p_user;
  elsif p_action = 'unkick' then
    update public.profiles set kicked_until = null, mod_reason = '' where id = p_user;
  elsif p_action = 'ban' then
    update public.profiles set status = 'banned', kicked_until = null, mod_reason = why where id = p_user;
    delete from public.group_members where user_id = p_user;
    if mail is not null then
      insert into public.banned_emails (email, reason) values (mail, why)
      on conflict (email) do update set reason = excluded.reason, banned_at = now();
    end if;
  elsif p_action = 'unban' then
    update public.profiles set status = 'active', kicked_until = null, mod_reason = '' where id = p_user;
    if mail is not null then delete from public.banned_emails where email = mail; end if;
  else
    raise exception 'Unknown action.';
  end if;
end $$;

-- ============ CONTENTS (short films, music, events shown on contents.html) ============
create table if not exists public.contents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 100),
  kind text not null default 'short_film' check (kind in ('short_film','music','event','other')),
  about text not null default '' check (char_length(about) <= 280),
  url text not null default '' check (char_length(url) <= 300),
  thumb_url text not null default '' check (char_length(thumb_url) <= 300),
  featured boolean not null default false,
  created_by uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists contents_created_idx on public.contents (featured desc, created_at desc);
alter table public.contents enable row level security;
drop policy if exists "contents readable" on public.contents;
drop policy if exists "staff adds contents" on public.contents;
drop policy if exists "staff edits contents" on public.contents;
drop policy if exists "staff removes contents" on public.contents;
create policy "contents readable" on public.contents for select using (true);
create policy "staff adds contents" on public.contents for insert
  with check (public.my_role() in ('dj','admin','developer') and created_by = auth.uid() and public.system_active());
create policy "staff edits contents" on public.contents for update
  using ((public.is_admin() or created_by = auth.uid()) and public.system_active())
  with check ((public.is_admin() or created_by = auth.uid()) and public.system_active());
create policy "staff removes contents" on public.contents for delete
  using ((public.is_admin() or created_by = auth.uid()) and public.system_active());

alter table public.banned_emails enable row level security;  -- no policies: only moderate_user can touch it

-- ============ GRANTS ============
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.posts, public.post_likes, public.post_reports, public.groups,
  public.group_members, public.group_posts, public.events, public.event_rsvps, public.partners, public.contents, public.station to anon, authenticated;
grant insert, update, delete on public.profiles, public.posts, public.post_likes, public.post_reports,
  public.groups, public.group_members, public.group_posts, public.events, public.event_rsvps, public.partners, public.contents, public.station to authenticated;

revoke all on function public.moderate_user(uuid, text, integer, text) from public;
grant execute on function public.moderate_user(uuid, text, integer, text) to authenticated;
revoke all on function public.my_role() from public;
revoke all on function public.is_admin() from public;
revoke all on function public.is_developer() from public;
revoke all on function public.system_active() from public;
revoke all on function public.ensure_profile() from public;
revoke all on function public.set_live(boolean) from public;
revoke all on function public.set_access_term(integer, text) from public;
revoke all on function public.handle_new_user() from public;
revoke all on function public.guard_profile() from public;
revoke all on function public.guard_station() from public;
revoke all on function public.check_post() from public;
revoke all on function public.check_group_post() from public;
revoke all on function public.after_report() from public;
grant execute on function public.my_role() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_developer() to anon, authenticated;
grant execute on function public.system_active() to anon, authenticated;
grant execute on function public.ensure_profile() to authenticated;
grant execute on function public.set_live(boolean) to authenticated;
grant execute on function public.set_access_term(integer, text) to authenticated;

-- ============ STORAGE (profile pictures, cover photos, and partner logos) ============
insert into storage.buckets (id, name, public) values ('avatars','avatars',true), ('covers','covers',true), ('partners','partners',true)
on conflict (id) do nothing;
update storage.buckets set public = true where id in ('avatars','covers','partners');

drop policy if exists "public media read" on storage.objects;
drop policy if exists "upload to own folder" on storage.objects;
drop policy if exists "update own files" on storage.objects;
drop policy if exists "delete own files" on storage.objects;

create policy "public media read" on storage.objects for select
  using (bucket_id in ('avatars','covers','partners'));
create policy "upload to own folder" on storage.objects for insert to authenticated
  with check (
    (bucket_id in ('avatars','covers') and (storage.foldername(name))[1] = auth.uid()::text)
    or (bucket_id = 'partners' and public.is_admin())
  );
create policy "update own files" on storage.objects for update to authenticated
  using (
    (bucket_id in ('avatars','covers') and (storage.foldername(name))[1] = auth.uid()::text)
    or (bucket_id = 'partners' and public.is_admin())
  )
  with check (
    (bucket_id in ('avatars','covers') and (storage.foldername(name))[1] = auth.uid()::text)
    or (bucket_id = 'partners' and public.is_admin())
  );
create policy "delete own files" on storage.objects for delete to authenticated
  using (
    (bucket_id in ('avatars','covers') and (storage.foldername(name))[1] = auth.uid()::text)
    or (bucket_id = 'partners' and public.is_admin())
  );

-- ============ STARTER DATA ============
insert into public.groups (name, about)
select v.name, v.about
from (values
  ('Banda at Barkada', 'Musicians looking for bandmates, gear swaps, and practice rooms.'),
  ('Gig Goers Manila', 'Weekly gig list, ride sharing, and venue reviews.'),
  ('Bagong Tugtog Submissions', 'Send demos for DJ Kiko''s show. One track per post.'),
  ('Radio Volunteers', 'Help with shoutouts, moderation, and station events.')
) as v(name, about)
where not exists (select 1 from public.groups g where g.name = v.name);

-- Ask PostgREST to pick up new tables/functions immediately.
notify pgrst, 'reload schema';

-- ============================================================
-- AFTER YOU SIGN UP ON THE SITE, make yourself the first admin.
-- Run this in the SQL Editor with your own email:
--
--   update public.profiles
--   set role = 'admin'
--   where id = (select id from auth.users where email = 'you@example.com');
--
-- Make the developer account (controls the access term and
-- the Reactivate button; can see remaining days):
--   update public.profiles
--   set role = 'developer'
--   where id = (select id from auth.users where email = 'dev@example.com');
--
-- Make a DJ:
--   update public.profiles
--   set role = 'dj'
--   where id = (select id from auth.users where email = 'dj@example.com');
--
-- Check or change the access term from SQL (developer-only in the app):
--   select access_amount, access_unit, access_expires_at, now() < access_expires_at as active
--   from public.station where id = 1;
--   select public.set_access_term(30, 'days');     -- or (3, 'months')
-- ============================================================
