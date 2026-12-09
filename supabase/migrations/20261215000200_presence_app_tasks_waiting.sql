-- "Aguardando o cliente": a tarefa fica esperando a resposta dele depois que eu respondi.
alter table presence_app.tasks
  add column if not exists waiting_since timestamptz,
  add column if not exists waiting_days integer check (waiting_days is null or (waiting_days between 1 and 30)),
  add column if not exists waiting_note text not null default '',
  add column if not exists waiting_log jsonb not null default '[]'::jsonb;
create index if not exists tasks_waiting_idx on presence_app.tasks (user_id) where waiting_since is not null;
