-- Centro de Aprendizado: aulas por projeto (resumo, passo a passo, ações, cuidados, glossário e prints).
create table presence_app.learn_lessons (
  id text not null check (char_length(id) between 1 and 80),
  user_id uuid not null default '00000000-0000-0000-0000-000000000001',
  project_id text not null check (char_length(project_id) between 1 and 80),
  module text not null default 'geral' check (char_length(module) <= 40),
  title text not null default '' check (char_length(title) <= 200),
  summary text not null default '' check (char_length(summary) <= 8000),
  topics jsonb not null default '[]'::jsonb,
  steps jsonb not null default '[]'::jsonb,
  actions jsonb not null default '[]'::jsonb,
  cautions jsonb not null default '[]'::jsonb,
  glossary jsonb not null default '[]'::jsonb,
  images jsonb not null default '[]'::jsonb,
  notes text not null default '' check (char_length(notes) <= 20000),
  source_url text not null default '' check (char_length(source_url) <= 1000),
  source_kind text not null default 'prints' check (char_length(source_kind) <= 20),
  done boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);
create index learn_lessons_project_idx on presence_app.learn_lessons (user_id, project_id, position);
create trigger learn_lessons_set_updated_at before update on presence_app.learn_lessons
  for each row execute function presence_app.set_updated_at();

alter table presence_app.learn_lessons enable row level security;
grant select, insert, update, delete on presence_app.learn_lessons to anon, authenticated, service_role;
create policy "sem login: dono fixo" on presence_app.learn_lessons for all to anon
  using (user_id = '00000000-0000-0000-0000-000000000001')
  with check (user_id = '00000000-0000-0000-0000-000000000001');
create policy "dono: linhas próprias" on presence_app.learn_lessons for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
