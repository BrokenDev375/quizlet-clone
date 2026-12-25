-- Apply as the database owner. No user credentials or service key needed by the app.
begin;
create table public.account_deletion_requests (
  account_id uuid primary key references auth.users(id) on delete cascade,
  id uuid not null unique default gen_random_uuid(),
  status text not null default 'requested'
    check (status in ('requested','reviewing','waiting_confirmation','confirmed','cancelled','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  confirmed_at timestamptz,
  user_message text not null default '' check (length(user_message) <= 2000)
);
alter table public.account_deletion_requests enable row level security;
revoke all on public.account_deletion_requests from public, anon, authenticated;
grant select on public.account_deletion_requests to authenticated;
grant select, update, delete on public.account_deletion_requests to service_role;
create policy deletion_request_owner_read on public.account_deletion_requests
  for select to authenticated using (account_id = (select auth.uid()));

-- No account identifier or operator-controlled values accepted from the caller.
create function public.request_account_deletion()
returns setof public.account_deletion_requests
language plpgsql security definer set search_path = ''
as $$
declare viewer uuid := auth.uid();
begin
  if viewer is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  insert into public.account_deletion_requests(account_id) values (viewer)
    on conflict (account_id) do nothing;
  return query select r.* from public.account_deletion_requests r where r.account_id = viewer;
end;
$$;
revoke all on function public.request_account_deletion() from public, anon;
grant execute on function public.request_account_deletion() to authenticated;
create function public.respond_account_deletion(response text)
returns setof public.account_deletion_requests
language plpgsql security definer set search_path = ''
as $$
declare viewer uuid := auth.uid();
begin
  if viewer is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if response = 'confirm' then
    return query update public.account_deletion_requests r
      set status='confirmed', confirmed_at=now(), updated_at=now()
      where r.account_id=viewer and r.status='waiting_confirmation' returning r.*;
  elsif response = 'cancel' then
    return query update public.account_deletion_requests r
      set status='cancelled', updated_at=now()
      where r.account_id=viewer and r.status in ('requested','reviewing','waiting_confirmation','confirmed')
      returning r.*;
  else
    raise exception 'Invalid response' using errcode = '22023';
  end if;
  if not found then
    raise exception 'Request status changed' using errcode = '22023';
  end if;
end;
$$;
revoke all on function public.respond_account_deletion(text) from public, anon;
grant execute on function public.respond_account_deletion(text) to authenticated;
comment on table public.account_deletion_requests is
  'Private operator queue. user_message is visible to the requester. Poll requested rows in Dashboard. No automatic account deletion.';
commit;
