-- Tarefas padrão por projeto: cada projeto tem o seu playbook de tarefas (null = projeto padrão, onde ficam os dados antigos).
alter table presence_app.client_default_tasks add column if not exists project_id text check (project_id is null or char_length(project_id) <= 80);
