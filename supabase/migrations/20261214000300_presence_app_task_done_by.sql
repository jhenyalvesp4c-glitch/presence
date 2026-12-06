-- Quem realizou a reunião/treinamento quando a tarefa é concluída.
alter table presence_app.tasks add column if not exists done_by text;
