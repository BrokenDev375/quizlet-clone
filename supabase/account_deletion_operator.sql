-- ADMINISTRATOR ONLY. Template, never called by the app.
-- Fill BOTH UUIDs from the reviewed private request. Null defaults prevent accidental use.
-- Rehearse on a disposable account before using the target deployment.
begin;
do $$
declare
  target_request uuid := null;
  expected_account uuid := null;
  item public.account_deletion_requests%rowtype;
  owns_objects boolean := false;
  deleted_count integer;
begin
  if target_request is null or expected_account is null then
    raise exception 'Set the reviewed request and account UUIDs explicitly';
  end if;
  select * into item from public.account_deletion_requests
    where id=target_request and account_id=expected_account for update;
  if not found or item.status <> 'confirmed' or item.confirmed_at is null then
    raise exception 'No matching owner-confirmed request; no deletion performed';
  end if;
  if to_regclass('storage.objects') is not null then
    execute 'select exists(select from storage.objects o where
      coalesce(to_jsonb(o)->>''owner_id'',to_jsonb(o)->>''owner'')=$1)'
      into owns_objects using expected_account::text;
    if owns_objects then
      raise exception 'Storage objects need separate review before account deletion';
    end if;
  end if;
  delete from auth.users where id=expected_account;
  get diagnostics deleted_count = row_count;
  if deleted_count <> 1 then
    raise exception 'Expected exactly one account; transaction aborted';
  end if;
  raise notice 'Processed private request %', target_request;
end;
$$;
commit;
