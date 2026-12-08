-- Roteiros de implantação alternativos por projeto: ao criar um cliente, escolhe-se qual usar (o padrão do projeto continua em setup_templates).
create table if not exists presence_app.setup_playbooks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default presence_app.owner_id(),
  project_id text not null,
  name text not null,
  description text not null default '',
  phases jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists setup_playbooks_proj on presence_app.setup_playbooks (user_id, project_id);
alter table presence_app.setup_playbooks enable row level security;
drop policy if exists "dono: linhas próprias" on presence_app.setup_playbooks;
create policy "dono: linhas próprias" on presence_app.setup_playbooks for all to authenticated using (user_id = (select presence_app.owner_id())) with check (user_id = (select presence_app.owner_id()));
revoke all on presence_app.setup_playbooks from anon;
grant select, insert, update, delete on presence_app.setup_playbooks to authenticated;
alter table presence_app.clients add column if not exists setup_playbook_id uuid null;
