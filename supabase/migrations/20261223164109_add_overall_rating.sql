-- Star ratings for each place, worked out from its reviews:
--   physical: step-free access and accessible toilet
--   sensory:  quiet space, noise, lighting and crowds
--   overall:  the average of the two, or null unless both have been rated
-- Each answer scores 5, 3 or 1. A review's physical and sensory scores are the
-- averages of its answers, skipping any the reviewer wasn't sure about, and a
-- place's ratings are the averages of its reviews. Keep the answers in step
-- with src/lib/reviewQuestions.js.
-- It runs with the visitor's own permissions, so hidden reviews don't count.
drop function public.get_place_stars(text[]);

create function public.get_place_stars(place_ids text[])
returns table (place_id text, overall numeric, physical numeric, sensory numeric, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  with scores as (
    select
      r.place_id,
      (
        case r.step_free when 'yes' then 5 when 'partly' then 3 when 'no' then 1 else 0 end
        + case r.accessible_toilet when 'yes' then 5 when 'no' then 1 else 0 end
      )::numeric / nullif(num_nonnulls(r.step_free, r.accessible_toilet), 0) as physical,
      (
        case r.quiet_space when 'yes' then 5 when 'moderate' then 3 when 'no' then 1 else 0 end
        + case r.noise when 'quiet' then 5 when 'moderate' then 3 when 'loud' then 1 else 0 end
        + case r.lighting when 'soft' then 5 when 'moderate' then 3 when 'bright' then 1 else 0 end
        + case r.crowds when 'calm' then 5 when 'moderate' then 3 when 'busy' then 1 else 0 end
      )::numeric / nullif(num_nonnulls(r.quiet_space, r.noise, r.lighting, r.crowds), 0) as sensory
    from public.reviews r
    where r.place_id = any(place_ids)
  ),
  averages as (
    select s.place_id, avg(s.physical) as physical, avg(s.sensory) as sensory, count(*) as total
    from scores s
    where s.physical is not null or s.sensory is not null
    group by s.place_id
  )
  select a.place_id, round((a.physical + a.sensory) / 2, 1), round(a.physical, 1), round(a.sensory, 1), a.total
  from averages a
$$;

revoke all on function public.get_place_stars(text[]) from public, anon, authenticated;
grant execute on function public.get_place_stars(text[]) to anon;

-- The earlier single rating, which nothing uses any more.
drop function public.get_place_ratings(text[]);
alter table public.reviews drop column rating;
