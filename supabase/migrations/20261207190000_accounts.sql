-- Accounts for everyone: sign-ups open (config.toml and the dashboard), and a signed-in user can delete their own
-- account, as Google Play requires. Row-level security from the init migration already keeps each user to their own
-- answers; deleting the auth.users row removes those answers through the foreign key's on delete cascade.

create function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = (select auth.uid());
$$;

comment on function public.delete_my_account() is
  'Deletes the calling user and, by cascade, every answer they gave. Called from Settings > Delete account.';

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
