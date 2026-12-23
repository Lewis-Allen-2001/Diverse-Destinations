-- Profiles ------------------------------------------------------------------

-- A person's reviews stay anonymous until they make a profile and turn
-- is_public on. Sign-in is handled by Clerk, so user_id is the Clerk user ID.
create table public.profiles (
  user_id text primary key default (auth.jwt()->>'sub'),
  username text not null unique check (username ~ '^[a-z0-9_-]{3,20}$'),
  -- Clerk stores the picture. This is a copy of its address, or null for none.
  avatar_url text check (avatar_url like 'https://img.clerk.com/%' and char_length(avatar_url) <= 2000),
  is_public boolean not null default false,
  -- Tick this in the Table Editor to take a profile off the site.
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;

-- Visitors can see public profiles, but not whose account they belong to.
grant select (username, avatar_url, is_public, hidden) on public.profiles to anon;

create policy "Anyone can see public profiles" on public.profiles
  for select to anon using (is_public and not hidden);

-- Signed-in people can manage their own profile. They cannot set user_id or hidden.
grant select, delete on public.profiles to authenticated;
grant insert (username, avatar_url, is_public, updated_at),
      update (username, avatar_url, is_public, updated_at)
  on public.profiles to authenticated;

create policy "People can see their own profile" on public.profiles
  for select to authenticated using ((select auth.jwt()->>'sub') = user_id);

create policy "People can add their own profile" on public.profiles
  for insert to authenticated with check ((select auth.jwt()->>'sub') = user_id);

create policy "People can change their own profile" on public.profiles
  for update to authenticated
  using ((select auth.jwt()->>'sub') = user_id)
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "People can delete their own profile" on public.profiles
  for delete to authenticated using ((select auth.jwt()->>'sub') = user_id);

-- Who wrote each review -----------------------------------------------------

-- This view can see every review and profile, so it lives in a schema that the
-- Data API doesn't expose, and only names people whose profile is public.
create schema if not exists private;
grant usage on schema private to anon;

create view private.visible_reviews with (security_barrier = true) as
  select
    r.id, r.place_id, r.place_name, r.place_address, r.lat, r.lon,
    r.step_free, r.accessible_toilet, r.quiet_space, r.noise, r.lighting, r.crowds, r.comment,
    r.updated_at,
    p.username, p.avatar_url
  from public.reviews r
  left join public.profiles p on p.user_id = r.user_id and p.is_public and not p.hidden
  where not r.hidden;

revoke all on private.visible_reviews from anon, authenticated;
grant select on private.visible_reviews to anon;

-- What the site reads: every visible review, with a username and picture only
-- if the reviewer chose to show them.
create view public.public_reviews with (security_invoker = true) as
  select * from private.visible_reviews;

revoke all on public.public_reviews from anon, authenticated;
grant select on public.public_reviews to anon;

-- Favourites ----------------------------------------------------------------

-- Places people have saved. Only the person who saved them can see them.
create table public.favourites (
  user_id text not null default (auth.jwt()->>'sub'),
  place_id text not null check (char_length(place_id) <= 600),
  place_name text not null check (char_length(place_name) <= 300),
  place_address text not null default '' check (char_length(place_address) <= 500),
  lat double precision not null,
  lon double precision not null,
  created_at timestamptz not null default now(),
  primary key (user_id, place_id)
);

alter table public.favourites enable row level security;
revoke all on public.favourites from anon, authenticated;

grant select, delete on public.favourites to authenticated;
grant insert (place_id, place_name, place_address, lat, lon) on public.favourites to authenticated;

create policy "People can see their own favourites" on public.favourites
  for select to authenticated using ((select auth.jwt()->>'sub') = user_id);

create policy "People can add their own favourites" on public.favourites
  for insert to authenticated with check ((select auth.jwt()->>'sub') = user_id);

create policy "People can remove their own favourites" on public.favourites
  for delete to authenticated using ((select auth.jwt()->>'sub') = user_id);
