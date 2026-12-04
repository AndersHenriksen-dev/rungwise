-- Rungwise backend: the concept graph, the append-only answer log and the content pack bucket.
-- Row-level security is on for every table. Sign-ups are off (config.toml and the dashboard), so "authenticated"
-- means me.

-- The concept graph. Filled from the content packs by the factory later; the app reads its own SQLite copy.
create table public.nodes (
  id text primary key,
  title text not null,
  area text not null
);

create table public.edges (
  from_id text not null references public.nodes (id) on delete cascade,
  to_id text not null references public.nodes (id) on delete cascade,
  primary key (from_id, to_id)
);

alter table public.nodes enable row level security;
alter table public.edges enable row level security;

create policy "Signed-in users read nodes" on public.nodes for select to authenticated using (true);
create policy "Signed-in users read edges" on public.edges for select to authenticated using (true);

-- The answer log. One row per AnswerEvent (schema/src/json/answer-event.schema.json). The id is the UUIDv7 the phone
-- made, so a resent event is recognised and ignored. seq is the server's arrival order and the pull cursor: answered_at
-- cannot be the cursor, because a phone that was offline for a week pushes old answers late.
create table public.answer_events (
  seq bigint generated always as identity unique,
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  question_id text not null,
  node_id text not null,
  depth text not null check (depth in ('remember', 'understand', 'apply', 'analyse', 'evaluate')),
  format text not null
    check (format in ('multipleChoice', 'numeric', 'ordering', 'spotTheError', 'scenario', 'freeText')),
  context text not null check (context in ('lesson', 'review', 'checkpoint')),
  checkpoint_id text,
  correct boolean not null,
  answered_at timestamptz not null,
  device_id text not null,
  response jsonb,
  received_at timestamptz not null default now()
);

create index answer_events_user_seq_idx on public.answer_events (user_id, seq);

alter table public.answer_events enable row level security;

-- Append only: select and insert on your own rows, and no update or delete policy at all, so neither is possible
-- through the API. The push uses insert ... on conflict do nothing, which needs no update right.
create policy "Users read their own answers" on public.answer_events
  for select to authenticated using (user_id = (select auth.uid()));

create policy "Users add their own answers" on public.answer_events
  for insert to authenticated with check (user_id = (select auth.uid()));

revoke update, delete, truncate on public.answer_events from anon, authenticated;

-- Content packs: public read, so the web demo can load them with no login. The content is public in the repo anyway.
-- Only the service role (the factory's publish step) writes here; no policy grants anyone else a write.
insert into storage.buckets (id, name, public)
values ('content-packs', 'content-packs', true)
on conflict (id) do nothing;
