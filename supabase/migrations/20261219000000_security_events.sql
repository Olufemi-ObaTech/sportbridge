begin;

create table if not exists public.security_events (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid default auth.uid() references public.profiles(id) on delete set null,
  event_type text not null check (event_type in ('frontend_error', 'security_error')),
  source text not null check (source in ('react_error_boundary', 'window_error', 'unhandled_rejection', 'security_policy_violation')),
  error_name text not null check (error_name ~ '^[A-Za-z0-9_.-]{1,80}$'),
  page_path text not null check (
    char_length(page_path) between 1 and 200
    and left(page_path, 1) = '/'
    and position('?' in page_path) = 0
    and position('#' in page_path) = 0
  ),
  status text not null default 'open' check (status in ('open', 'acknowledged', 'resolved')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check ((status = 'open' and reviewed_by is null and reviewed_at is null)
    or (status <> 'open' and reviewed_at is not null))
);

create index if not exists security_events_queue_idx
  on public.security_events (status, created_at desc);

alter table public.security_events enable row level security;

drop policy if exists "security events client insert" on public.security_events;
drop policy if exists "security events admin read" on public.security_events;
drop policy if exists "security events admin update" on public.security_events;

create policy "security events client insert" on public.security_events
  for insert to authenticated
  with check (
    status = 'open'
    and reviewed_by is null
    and reviewed_at is null
    and profile_id = (select auth.uid())
  );

create policy "security events admin read" on public.security_events
  for select to authenticated
  using (public.current_user_is_admin());

create policy "security events admin update" on public.security_events
  for update to authenticated
  using (public.current_user_is_admin())
  with check (
    public.current_user_is_admin()
    and (status = 'open' or (reviewed_by = (select auth.uid()) and reviewed_at is not null))
  );

create or replace function public.enforce_security_event_rate_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.profile_id is distinct from (select auth.uid()) then
    raise exception 'Security events must be associated with the signed-in user.';
  end if;

  if (
    select count(*)
    from public.security_events
    where profile_id = new.profile_id
      and created_at > now() - interval '10 minutes'
  ) >= 20 then
    raise exception 'Security event reporting rate limit exceeded.';
  end if;

  return new;
end;
$$;

revoke all on function public.enforce_security_event_rate_limit() from public, anon, authenticated;

drop trigger if exists security_events_rate_limit on public.security_events;
create trigger security_events_rate_limit
  before insert on public.security_events
  for each row execute function public.enforce_security_event_rate_limit();

revoke all on public.security_events from anon, authenticated;
grant insert (event_type, source, error_name, page_path, profile_id)
  on public.security_events to authenticated;
grant select on public.security_events to authenticated;
grant update (status, reviewed_by, reviewed_at)
  on public.security_events to authenticated;

commit;
