-- Documentação por projeto: cada pasta pertence a um projeto (null = projeto padrão, onde ficam os dados antigos).
-- Os documentos seguem a pasta em que estão (library_docs.folder_id).
alter table presence_app.library_folders add column if not exists project_id text check (project_id is null or char_length(project_id) <= 80);
