begin;

drop policy if exists "teams public read" on public.teams;
drop policy if exists "teams authenticated read" on public.teams;
create policy "teams public read" on public.teams for select to anon
  using (exists (
    select 1 from public.academy_profiles as academy
    join public.clubs as club on club.id = academy.club_id
    where academy.id = academy_id and club.status = 'active' and public.profile_is_active(academy.user_id)
  ));
create policy "teams authenticated read" on public.teams for select to authenticated
  using (exists (
    select 1 from public.academy_profiles as academy
    join public.clubs as club on club.id = academy.club_id
    where academy.id = academy_id and club.status = 'active' and public.profile_is_active(academy.user_id)
  ) or public.current_user_owns_academy(academy_id) or public.current_user_is_admin());

drop policy if exists "media assets visible read" on public.media_assets;
drop policy if exists "media assets authenticated read" on public.media_assets;
drop policy if exists "media: public read" on public.media_assets;
create policy "media assets visible read" on public.media_assets for select to anon
  using (
    visibility = 'public' and asset_type <> 'document' and (
      (player_id is not null and exists (select 1 from public.players where players.id = player_id and players.is_public and players.status = 'active'))
      or (feed_post_id is not null and exists (select 1 from public.feed_posts where feed_posts.id = feed_post_id and feed_posts.visibility = 'public' and feed_posts.status = 'published'))
    )
  );
create policy "media assets authenticated read" on public.media_assets for select to authenticated
  using (
    (visibility = 'public' and asset_type <> 'document' and (
      (player_id is not null and exists (select 1 from public.players where players.id = player_id and players.is_public and players.status = 'active'))
      or (feed_post_id is not null and exists (select 1 from public.feed_posts where feed_posts.id = feed_post_id and feed_posts.visibility = 'public' and feed_posts.status = 'published'))
    ))
    or owner_id = (select auth.uid())
    or public.current_user_is_admin()
  );

drop policy if exists "feed posts visible read" on public.feed_posts;
drop policy if exists "feed posts authenticated read" on public.feed_posts;
drop policy if exists "feed_posts: public read" on public.feed_posts;
drop policy if exists "feed: public read" on public.feed_posts;
create policy "feed posts visible read" on public.feed_posts for select to anon
  using (visibility = 'public' and status = 'published' and public.profile_is_active(author_id));
create policy "feed posts authenticated read" on public.feed_posts for select to authenticated
  using ((visibility = 'public' and status = 'published' and public.profile_is_active(author_id))
    or author_id = (select auth.uid()) or public.current_user_is_admin());

drop policy if exists "post comments visible read" on public.post_comments;
drop policy if exists "post comments authenticated read" on public.post_comments;
drop policy if exists "post_comments: read" on public.post_comments;
drop policy if exists "comments: read all" on public.post_comments;
create policy "post comments visible read" on public.post_comments for select to anon
  using (deleted_at is null and exists (
    select 1 from public.feed_posts
    where feed_posts.id = feed_post_id and feed_posts.visibility = 'public' and feed_posts.status = 'published'
  ));
create policy "post comments authenticated read" on public.post_comments for select to authenticated
  using ((deleted_at is null and exists (
    select 1 from public.feed_posts
    where feed_posts.id = feed_post_id and feed_posts.visibility = 'public' and feed_posts.status = 'published'
  )) or user_id = (select auth.uid()) or public.current_user_is_admin());

drop policy if exists "post likes visible read" on public.post_likes;
drop policy if exists "post likes authenticated read" on public.post_likes;
drop policy if exists "post_likes: read" on public.post_likes;
drop policy if exists "likes: read all" on public.post_likes;
create policy "post likes visible read" on public.post_likes for select to anon
  using (exists (
    select 1 from public.feed_posts
    where feed_posts.id = feed_post_id and feed_posts.visibility = 'public' and feed_posts.status = 'published'
  ));
create policy "post likes authenticated read" on public.post_likes for select to authenticated
  using (exists (
    select 1 from public.feed_posts
    where feed_posts.id = feed_post_id and feed_posts.visibility = 'public' and feed_posts.status = 'published'
  ) or user_id = (select auth.uid()) or public.current_user_is_admin());

drop policy if exists "try outs public read" on public.try_outs;
drop policy if exists "try outs authenticated read" on public.try_outs;
create policy "try outs public read" on public.try_outs for select to anon
  using (status = 'open' and public.profile_is_active(posted_by_user_id));
create policy "try outs authenticated read" on public.try_outs for select to authenticated
  using ((status = 'open' and public.profile_is_active(posted_by_user_id))
    or posted_by_user_id = (select auth.uid()) or public.current_user_is_admin());

commit;
