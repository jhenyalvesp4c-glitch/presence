-- Post-it flutuante do projeto: lembretes rápidos (lista de itens que se marcam como feitos).
create table if not exists presence_app.sticky_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default presence_app.owner_id(),
  project_id text not null,
  items jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
create unique index if not exists sticky_notes_uq on presence_app.sticky_notes (user_id, project_id);
alter table presence_app.sticky_notes enable row level security;
drop policy if exists "dono: linhas próprias" on presence_app.sticky_notes;
create policy "dono: linhas próprias" on presence_app.sticky_notes for all to authenticated using (user_id = (select presence_app.owner_id())) with check (user_id = (select presence_app.owner_id()));
revoke all on presence_app.sticky_notes from anon;
grant select, insert, update, delete on presence_app.sticky_notes to authenticated;
