-- Reviews that visitors have asked us to look at. Nothing here says who sent
-- the report. Deleting a review deletes its reports too.
create table public.reports (
  id bigint generated always as identity primary key,
  review_id bigint not null references public.reviews (id) on delete cascade,
  reason text not null check (reason in ('private', 'abusive', 'misleading', 'spam', 'profile', 'other')),
  details text check (char_length(details) <= 1000),
  created_at timestamptz not null default now()
);

create index reports_review_id_idx on public.reports (review_id);

alter table public.reports enable row level security;
revoke all on public.reports from anon, authenticated;

-- The site can add reports, but can't read, change or remove them.
grant insert (review_id, reason, details) on public.reports to anon;

create policy "Anyone can report a review they can see" on public.reports
  for insert to anon
  with check (exists (select 1 from public.reviews where reviews.id = review_id));

-- What to look at in the SQL Editor or Table Editor: each report next to the
-- review it's about. It's in a schema that the Data API doesn't expose.
create view private.reported_reviews as
  select
    reports.id as report_id, reports.created_at as reported_at, reports.reason, reports.details,
    reviews.id as review_id, reviews.hidden, reviews.place_name, reviews.comment,
    profiles.username, profiles.avatar_url
  from public.reports
  join public.reviews on reviews.id = reports.review_id
  left join public.profiles on profiles.user_id = reviews.user_id
  order by reports.created_at desc;

revoke all on private.reported_reviews from anon, authenticated;
