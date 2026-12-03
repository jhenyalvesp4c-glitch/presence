-- Playbooks por projeto (null = projeto padrão, que também tem o modelo que vem com o Orion).
alter table presence_app.user_playbooks add column if not exists project_id text check (project_id is null or char_length(project_id) <= 80);
