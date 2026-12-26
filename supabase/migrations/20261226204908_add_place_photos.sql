-- Photos of places that visitors have sent in. Nobody else can see one until
-- it's approved. The files are in the place-photos bucket, named <id>.jpg.
create table public.place_photos (
  id uuid primary key default gen_random_uuid(),
  user_id text not null default (auth.jwt()->>'sub'),
  place_id text not null check (char_length(place_id) <= 600),
  place_name text not null check (char_length(place_name) <= 300),
  -- Read out by screen readers.
  description text not null check (char_length(description) between 1 and 200),
  -- Tick this in the Table Editor to put the photo on the site.
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, place_id)
);

create index place_photos_place_id_idx on public.place_photos (place_id) where approved;

alter table public.place_photos enable row level security;
revoke all on public.place_photos from anon, authenticated;

-- Visitors can see approved photos, but not who sent them.
grant select (id, place_id, description, approved, created_at) on public.place_photos to anon;

create policy "Anyone can see approved photos" on public.place_photos
  for select to anon using (approved);

-- Signed-in people can add and remove their own. They cannot set user_id or approved.
grant select, delete on public.place_photos to authenticated;
grant insert (place_id, place_name, description) on public.place_photos to authenticated;

create policy "People can see their own photos" on public.place_photos
  for select to authenticated using ((select auth.jwt()->>'sub') = user_id);

create policy "People can add their own photos" on public.place_photos
  for insert to authenticated with check ((select auth.jwt()->>'sub') = user_id);

create policy "People can remove their own photos" on public.place_photos
  for delete to authenticated using ((select auth.jwt()->>'sub') = user_id);

-- The files ----------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('place-photos', 'place-photos', false, 2097152, array['image/jpeg']);

create policy "Anyone can see approved photo files" on storage.objects
  for select to anon using (
    bucket_id = 'place-photos'
    and exists (select 1 from public.place_photos p where p.approved and p.id::text || '.jpg' = name)
  );

create policy "People can see their own photo files" on storage.objects
  for select to authenticated using (
    bucket_id = 'place-photos'
    and exists (
      select 1 from public.place_photos p
      where p.user_id = (select auth.jwt()->>'sub') and p.id::text || '.jpg' = name
    )
  );

-- Not once it's approved, so that an approved photo can't be swapped.
create policy "People can add files for their own new photos" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'place-photos'
    and exists (
      select 1 from public.place_photos p
      where p.user_id = (select auth.jwt()->>'sub') and not p.approved and p.id::text || '.jpg' = name
    )
  );

create policy "People can remove their own photo files" on storage.objects
  for delete to authenticated using (
    bucket_id = 'place-photos'
    and exists (
      select 1 from public.place_photos p
      where p.user_id = (select auth.jwt()->>'sub') and p.id::text || '.jpg' = name
    )
  );

-- Pictures for favourites ---------------------------------------------------

-- Where to find a Wikimedia photo of the place (a Wikidata ID or a Commons
-- file), and what kind of place it is.
alter table public.favourites
  add column wiki text check (wiki ~ '^(Q[0-9]{1,12}|File:.{1,240})$'),
  add column kind text check (char_length(kind) <= 20);

grant insert (wiki, kind) on public.favourites to authenticated;
