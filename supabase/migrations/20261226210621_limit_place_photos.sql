-- Keeps photos well inside Supabase's free 1 GB of file storage:
-- 2,000 photos of up to 300 KB is 600 MB at the very most.
update storage.buckets set file_size_limit = 307200 where id = 'place-photos';

-- Runs with the owner's rights, because people can't see each other's photos.
create function private.limit_place_photos() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.place_photos where user_id = new.user_id and not approved) >= 5 then
    raise exception 'Too many photos waiting' using errcode = 'PH001';
  end if;
  -- Counts files as well as rows, in case a file outlives its row.
  if greatest(
    (select count(*) from public.place_photos),
    (select count(*) from storage.objects where bucket_id = 'place-photos')
  ) >= 2000 then
    raise exception 'Photo storage is full' using errcode = 'PH002';
  end if;
  return new;
end;
$$;

revoke all on function private.limit_place_photos() from public, anon, authenticated;

create trigger limit_place_photos before insert on public.place_photos
  for each row execute function private.limit_place_photos();
