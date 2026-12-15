-- Pedidos de reunião a marcar: cada um tem estado (proposta, aguardando equipe/cliente, confirmada, remarcar, desistiu),
-- horário pretendido, tentativas anteriores e o momento em que foi perguntado (para cobrar em minutos).
create table if not exists presence_app.meeting_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default presence_app.owner_id(),
  project_id text not null,
  client_id uuid null,
  client_name text not null default '',
  topic text not null default '',
  status text not null default 'proposta' check (status in ('proposta','equipe','cliente','confirmada','remarcar','desistiu','feita')),
  meet_date date null,
  meet_time time null,
  duration_min integer not null default 60 check (duration_min between 5 and 480),
  attempts jsonb not null default '[]'::jsonb,
  asked_at timestamptz null,
  chase_min integer null check (chase_min is null or chase_min between 5 and 1440),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists meeting_requests_proj on presence_app.meeting_requests (user_id, project_id, meet_date);
alter table presence_app.meeting_requests enable row level security;
drop policy if exists "dono: linhas próprias" on presence_app.meeting_requests;
create policy "dono: linhas próprias" on presence_app.meeting_requests for all to authenticated using (user_id = (select presence_app.owner_id())) with check (user_id = (select presence_app.owner_id()));
revoke all on presence_app.meeting_requests from anon;
grant select, insert, update, delete on presence_app.meeting_requests to authenticated;

-- Horários em que a equipe já está ocupada (ex.: reuniões de meio-dia, 14h e 16h).
create table if not exists presence_app.meeting_team_busy (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default presence_app.owner_id(),
  project_id text not null,
  busy_date date not null,
  start_time time not null,
  end_time time not null,
  label text not null default '',
  created_at timestamptz not null default now(),
  check (end_time > start_time)
);
create index if not exists meeting_team_busy_proj on presence_app.meeting_team_busy (user_id, project_id, busy_date);
alter table presence_app.meeting_team_busy enable row level security;
drop policy if exists "dono: linhas próprias" on presence_app.meeting_team_busy;
create policy "dono: linhas próprias" on presence_app.meeting_team_busy for all to authenticated using (user_id = (select presence_app.owner_id())) with check (user_id = (select presence_app.owner_id()));
revoke all on presence_app.meeting_team_busy from anon;
grant select, insert, update, delete on presence_app.meeting_team_busy to authenticated;
