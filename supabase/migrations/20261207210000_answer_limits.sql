-- Limits on the answer log, now that anyone can sign up. Row-level security already keeps each account to its own
-- rows, but one account with a script could still fill the free plan's 500 MB database and take the app down for
-- everyone. Real answers are small and few: a long day is a few hundred.

-- Caps on every free-form column. Ids in the content are under 100 characters; a response is a choice, a number or a
-- short list.
alter table public.answer_events
  add constraint answer_events_question_id_len check (char_length(question_id) <= 200),
  add constraint answer_events_node_id_len check (char_length(node_id) <= 200),
  add constraint answer_events_checkpoint_id_len check (char_length(checkpoint_id) <= 200),
  add constraint answer_events_device_id_len check (char_length(device_id) <= 100),
  add constraint answer_events_response_size check (octet_length(response::text) <= 4096);

-- At most 5,000 new answers per account per 24 hours. A phone that was offline for a week pushes far fewer, and a
-- push that goes over fails as a whole and is retried by the next sync.
create index answer_events_user_received_idx on public.answer_events (user_id, received_at);

create function public.limit_answer_events()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  -- A resend that inserted nothing (on conflict do nothing) is never refused, so a full day cannot block a sync.
  if not exists (select 1 from new_rows) then
    return null;
  end if;
  if (
    select count(*) from public.answer_events
    where user_id = (select auth.uid()) and received_at > now() - interval '24 hours'
  ) > 5000 then
    raise exception 'Too many answers in 24 hours' using errcode = 'P0001';
  end if;
  return null;
end;
$$;

revoke execute on function public.limit_answer_events() from public, anon, authenticated;

create trigger answer_events_daily_limit
  after insert on public.answer_events
  referencing new table as new_rows
  for each statement execute function public.limit_answer_events();
