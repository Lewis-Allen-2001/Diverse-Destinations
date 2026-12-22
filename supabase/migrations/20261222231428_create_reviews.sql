-- Accessibility reviews, one per person per place.
-- Sign-in is handled by Clerk: auth.jwt()->>'sub' is the Clerk user ID.
create table public.reviews (
  id bigint generated always as identity primary key,
  user_id text not null default (auth.jwt()->>'sub'),

  -- The name and position are saved too, so a review can still be matched to
  -- its place if Geoapify ever changes its IDs.
  place_id text not null check (char_length(place_id) <= 600),
  place_name text not null check (char_length(place_name) <= 300),
  place_address text not null default '' check (char_length(place_address) <= 500),
  lat double precision not null,
  lon double precision not null,

  -- Null means the reviewer wasn't sure. Keep these in step with
  -- src/lib/reviewQuestions.js.
  step_free text check (step_free in ('yes', 'partly', 'no')),
  accessible_toilet text check (accessible_toilet in ('yes', 'no')),
  quiet_space text check (quiet_space in ('yes', 'no')),
  noise text check (noise in ('quiet', 'moderate', 'loud')),
  lighting text check (lighting in ('soft', 'moderate', 'bright')),
  crowds text check (crowds in ('calm', 'moderate', 'busy')),
  comment text check (char_length(comment) between 1 and 1000),

  -- Tick this in the Table Editor to take a review off the site.
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (user_id, place_id),
  check (num_nonnulls(step_free, accessible_toilet, quiet_space, noise, lighting, crowds, comment) > 0)
);

create index reviews_place_id_idx on public.reviews (place_id, updated_at desc);

alter table public.reviews enable row level security;

-- Start from no access, then allow only what the site needs.
revoke all on public.reviews from anon, authenticated;

-- Visitors can read reviews, but not who wrote them.
grant select (
  id, place_id, place_name, place_address, lat, lon,
  step_free, accessible_toilet, quiet_space, noise, lighting, crowds, comment,
  hidden, created_at, updated_at
) on public.reviews to anon;

-- Signed-in people can manage their own review. They cannot set user_id or hidden.
grant select, delete on public.reviews to authenticated;
grant insert (
  place_id, place_name, place_address, lat, lon,
  step_free, accessible_toilet, quiet_space, noise, lighting, crowds, comment, updated_at
), update (
  place_id, place_name, place_address, lat, lon,
  step_free, accessible_toilet, quiet_space, noise, lighting, crowds, comment, updated_at
) on public.reviews to authenticated;

create policy "Anyone can read visible reviews" on public.reviews
  for select to anon using (not hidden);

create policy "People can read their own reviews" on public.reviews
  for select to authenticated using ((select auth.jwt()->>'sub') = user_id);

create policy "People can add their own reviews" on public.reviews
  for insert to authenticated with check ((select auth.jwt()->>'sub') = user_id);

create policy "People can change their own reviews" on public.reviews
  for update to authenticated
  using ((select auth.jwt()->>'sub') = user_id)
  with check ((select auth.jwt()->>'sub') = user_id);

create policy "People can delete their own reviews" on public.reviews
  for delete to authenticated using ((select auth.jwt()->>'sub') = user_id);
