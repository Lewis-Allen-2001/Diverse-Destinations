-- Adds "Moderate" as a middle answer for quiet space, worth 3 stars.
-- Existing answers and their stars stay the same.
alter table public.reviews
  drop constraint reviews_quiet_space_check,
  add constraint reviews_quiet_space_check check (quiet_space in ('yes', 'moderate', 'no'));

-- The same scoring as before, with quiet_space's new answer added.
alter table public.reviews
  alter column rating set expression as (
    (
      case step_free when 'yes' then 5 when 'partly' then 3 when 'no' then 1 else 0 end
      + case quiet_space when 'yes' then 5 when 'moderate' then 3 when 'no' then 1 else 0 end
      + case noise when 'quiet' then 5 when 'moderate' then 3 when 'loud' then 1 else 0 end
      + case lighting when 'soft' then 5 when 'moderate' then 3 when 'bright' then 1 else 0 end
      + case crowds when 'calm' then 5 when 'moderate' then 3 when 'busy' then 1 else 0 end
    )::numeric / nullif(num_nonnulls(step_free, quiet_space, noise, lighting, crowds), 0)
  );
