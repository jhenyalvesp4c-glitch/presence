-- "Frentes": tarefa-mãe com subtarefas que andam ao mesmo tempo. As subtarefas ficam dentro da própria tarefa (jsonb), para não aparecerem soltas nas outras telas.
-- sub_mode nulo = tarefa comum; 'par' = subtarefas ao mesmo tempo; 'seq' = em ordem.
alter table presence_app.tasks add column if not exists subtasks jsonb not null default '[]'::jsonb;
alter table presence_app.tasks add column if not exists sub_mode text check (sub_mode in ('par','seq'));
