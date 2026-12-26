-- People can report photos too ----------------------------------------------

alter table public.reports
  alter column review_id drop not null,
  add column photo_id uuid references public.place_photos (id) on delete cascade,
  add check (num_nonnulls(review_id, photo_id) = 1);

create index reports_photo_id_idx on public.reports (photo_id);

grant insert (photo_id) on public.reports to anon;

create policy "Anyone can report a photo they can see" on public.reports
  for insert to anon
  with check (exists (select 1 from public.place_photos where place_photos.id = photo_id));

-- The admin page ------------------------------------------------------------

-- Who can use it. Nobody can add themselves: this can only be changed from the
-- Supabase dashboard. user_id is the Clerk user ID.
create table private.admins (user_id text primary key);
alter table private.admins enable row level security;
revoke all on private.admins from anon, authenticated;

-- These run with the owner's rights, so each one checks who's asking. They're
-- in a schema that the Data API doesn't expose. The ones the site calls are at
-- the end.
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins where user_id = auth.jwt()->>'sub');
$$;

-- How many things need looking at, or null if the person isn't an admin.
create function private.admin_waiting() returns integer
language sql stable security definer set search_path = '' as $$
  select case when private.is_admin() then (
    (select count(distinct coalesce(review_id::text, photo_id::text)) from public.reports)
    + (select count(*) from public.place_photos where not approved)
  )::integer end;
$$;

-- Everything the admin page shows, or null if the person isn't an admin.
create function private.admin_queue() returns json
language sql stable security definer set search_path = '' as $$
  select case when private.is_admin() then json_build_object(
    'reportedReviews', (
      select coalesce(json_agg(item order by first_reported), '[]') from (
        select min(p.created_at) as first_reported, json_build_object(
          'id', r.id, 'place_name', r.place_name, 'place_address', r.place_address,
          'step_free', r.step_free, 'accessible_toilet', r.accessible_toilet, 'quiet_space', r.quiet_space,
          'noise', r.noise, 'lighting', r.lighting, 'crowds', r.crowds, 'comment', r.comment,
          'updated_at', r.updated_at, 'hidden', r.hidden,
          'username', w.username, 'avatar_url', w.avatar_url,
          'reports', json_agg(json_build_object('id', p.id, 'reason', p.reason, 'details', p.details) order by p.created_at)
        ) as item
        from public.reports p
        join public.reviews r on r.id = p.review_id
        -- The username only shows on the site if the profile is public.
        left join public.profiles w on w.user_id = r.user_id and w.is_public and not w.hidden
        group by r.id, w.username, w.avatar_url
      ) reviews
    ),
    'reportedPhotos', (
      select coalesce(json_agg(item order by first_reported), '[]') from (
        select min(p.created_at) as first_reported, json_build_object(
          'id', f.id, 'place_name', f.place_name, 'description', f.description,
          'reports', json_agg(json_build_object('id', p.id, 'reason', p.reason, 'details', p.details) order by p.created_at)
        ) as item
        from public.reports p
        join public.place_photos f on f.id = p.photo_id
        group by f.id
      ) photos
    ),
    'newPhotos', (
      select coalesce(json_agg(json_build_object('id', id, 'place_name', place_name, 'description', description)
        order by created_at), '[]')
      from public.place_photos where not approved
    ),
    'hiddenReviews', (
      select coalesce(json_agg(json_build_object('id', id, 'place_name', place_name, 'comment', comment)
        order by updated_at desc), '[]')
      from public.reviews where hidden
    ),
    'hiddenProfiles', (
      select coalesce(json_agg(json_build_object('id', username) order by username), '[]')
      from public.profiles where hidden
    )
  ) end;
$$;

-- Does one thing to one item. It returns false if there's no such item any more.
create function private.admin_act(action text, target text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  case action
    when 'keep-review' then
      delete from public.reports where review_id = target::bigint;
    when 'hide-review' then
      delete from public.reports where review_id = target::bigint;
      update public.reviews set hidden = true where id = target::bigint;
    when 'show-review' then
      update public.reviews set hidden = false where id = target::bigint;
    when 'hide-profile' then
      update public.profiles set hidden = true where username = target;
    when 'show-profile' then
      update public.profiles set hidden = false where username = target;
    when 'approve-photo' then
      update public.place_photos set approved = true where id = target::uuid;
    when 'keep-photo' then
      delete from public.reports where photo_id = target::uuid;
    when 'remove-photo' then
      -- The site deletes the file first. This also deletes any reports.
      delete from public.place_photos where id = target::uuid;
    else
      raise exception 'Unknown action' using errcode = '22023';
  end case;
  return found;
end;
$$;

revoke all on function
  private.is_admin(), private.admin_waiting(), private.admin_queue(), private.admin_act(text, text)
  from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function
  private.is_admin(), private.admin_waiting(), private.admin_queue(), private.admin_act(text, text)
  to authenticated;

-- What the site calls.
create function public.admin_waiting() returns integer
language sql stable security invoker set search_path = '' as 'select private.admin_waiting()';

create function public.admin_queue() returns json
language sql stable security invoker set search_path = '' as 'select private.admin_queue()';

create function public.admin_act(action text, target text) returns boolean
language sql security invoker set search_path = '' as 'select private.admin_act(action, target)';

revoke all on function public.admin_waiting(), public.admin_queue(), public.admin_act(text, text)
  from public, anon, authenticated;
grant execute on function public.admin_waiting(), public.admin_queue(), public.admin_act(text, text)
  to authenticated;

-- Admins can look at and remove photo files.
create policy "Admins can see photo files" on storage.objects
  for select to authenticated using (bucket_id = 'place-photos' and (select private.is_admin()));

create policy "Admins can remove photo files" on storage.objects
  for delete to authenticated using (bucket_id = 'place-photos' and (select private.is_admin()));
