-- A star rating for each review, worked out from five of its answers.
-- Each answer scores 5, 3 or 1 and the rating is their average. Questions the
-- reviewer wasn't sure about are skipped, and it is null if none were answered.
-- The database works it out, so it always matches the answers and can't be set
-- by hand. Keep the answers in step with src/lib/reviewQuestions.js.
alter table public.reviews
  add column rating numeric(2, 1) generated always as (
    (
      case step_free when 'yes' then 5 when 'partly' then 3 when 'no' then 1 else 0 end
      + case quiet_space when 'yes' then 5 when 'no' then 1 else 0 end
      + case noise when 'quiet' then 5 when 'moderate' then 3 when 'loud' then 1 else 0 end
      + case lighting when 'soft' then 5 when 'moderate' then 3 when 'bright' then 1 else 0 end
      + case crowds when 'calm' then 5 when 'moderate' then 3 when 'busy' then 1 else 0 end
    )::numeric / nullif(num_nonnulls(step_free, quiet_space, noise, lighting, crowds), 0)
  ) stored;

grant select (rating) on public.reviews to anon;

-- The average rating for each place in a list, used by the search results.
-- It runs with the visitor's own permissions, so hidden reviews don't count.
create function public.get_place_ratings(place_ids text[])
returns table (place_id text, average numeric, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select r.place_id, round(avg(r.rating), 1), count(*)
  from public.reviews r
  where r.place_id = any(place_ids) and r.rating is not null
  group by r.place_id
$$;

revoke all on function public.get_place_ratings(text[]) from public, anon, authenticated;
grant execute on function public.get_place_ratings(text[]) to anon;
