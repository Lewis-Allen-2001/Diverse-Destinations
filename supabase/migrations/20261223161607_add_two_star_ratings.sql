-- Two star ratings for each place, so that a quiet place with steps at the
-- door can't look accessible to everyone:
--   physical: step-free access
--   sensory:  quiet space, noise, lighting and crowds
-- Each answer scores 5, 3 or 1. A review's sensory score is the average of its
-- answers, skipping any the reviewer wasn't sure about, and a place's rating is
-- the average of its reviews. Keep the answers in step with
-- src/lib/reviewQuestions.js.
-- It runs with the visitor's own permissions, so hidden reviews don't count.
create function public.get_place_stars(place_ids text[])
returns table (place_id text, physical numeric, sensory numeric, total bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  with scores as (
    select
      r.place_id,
      case r.step_free when 'yes' then 5 when 'partly' then 3 when 'no' then 1 end as physical,
      (
        case r.quiet_space when 'yes' then 5 when 'moderate' then 3 when 'no' then 1 else 0 end
        + case r.noise when 'quiet' then 5 when 'moderate' then 3 when 'loud' then 1 else 0 end
        + case r.lighting when 'soft' then 5 when 'moderate' then 3 when 'bright' then 1 else 0 end
        + case r.crowds when 'calm' then 5 when 'moderate' then 3 when 'busy' then 1 else 0 end
      )::numeric / nullif(num_nonnulls(r.quiet_space, r.noise, r.lighting, r.crowds), 0) as sensory
    from public.reviews r
    where r.place_id = any(place_ids)
  )
  select s.place_id, round(avg(s.physical), 1), round(avg(s.sensory), 1), count(*)
  from scores s
  where s.physical is not null or s.sensory is not null
  group by s.place_id
$$;

revoke all on function public.get_place_stars(text[]) from public, anon, authenticated;
grant execute on function public.get_place_stars(text[]) to anon;
