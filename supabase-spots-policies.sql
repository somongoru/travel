grant usage on schema public to anon, authenticated;
grant select on public.spots to anon, authenticated;
grant insert, delete on public.spots to authenticated;

alter table public.spots enable row level security;

drop policy if exists "spots_select" on public.spots;
create policy "spots_select"
  on public.spots for select
  to anon, authenticated
  using (true);

drop policy if exists "spots_insert" on public.spots;
create policy "spots_insert"
  on public.spots for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "spots_delete" on public.spots;
create policy "spots_delete"
  on public.spots for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 同じユーザーが同じ場所へ二重登録できないようにする
create unique index if not exists likes_spot_user_unique
  on public.likes (spot_id, user_id);
create unique index if not exists wants_spot_user_unique
  on public.wants (spot_id, user_id);

grant select, insert, delete on public.likes to authenticated;
grant select, insert, delete on public.wants to authenticated;

alter table public.likes enable row level security;
alter table public.wants enable row level security;

drop policy if exists "likes_select_own" on public.likes;
create policy "likes_select_own"
  on public.likes for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "likes_insert_own" on public.likes;
create policy "likes_insert_own"
  on public.likes for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "likes_delete_own" on public.likes;
create policy "likes_delete_own"
  on public.likes for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "wants_select_own" on public.wants;
create policy "wants_select_own"
  on public.wants for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "wants_insert_own" on public.wants;
create policy "wants_insert_own"
  on public.wants for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "wants_delete_own" on public.wants;
create policy "wants_delete_own"
  on public.wants for delete to authenticated
  using ((select auth.uid()) = user_id);

-- script.jsが使用するStorageバケットのポリシー
drop policy if exists "spot_photos_select" on storage.objects;
create policy "spot_photos_select"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'spot-photos');

drop policy if exists "spot_photos_insert" on storage.objects;
create policy "spot_photos_insert"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'spot-photos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );

drop policy if exists "spot_photos_delete" on storage.objects;
create policy "spot_photos_delete"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'spot-photos'
    and owner_id = (select auth.uid()::text)
  );
