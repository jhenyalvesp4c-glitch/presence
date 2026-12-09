-- Acompanhamento por dias: um passo pode ser seguido dia a dia (Dia 1, 2, 3...).
alter table presence_app.client_setup
  add column if not exists follow_days integer check (follow_days is null or (follow_days between 1 and 30)),
  add column if not exists follow_started_at timestamptz,
  add column if not exists follow_log jsonb not null default '[]'::jsonb;
