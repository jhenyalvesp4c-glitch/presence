-- Tipo de espera de uma tarefa: aguardando o cliente ou a equipe.
alter table presence_app.tasks
  add column if not exists waiting_kind text check (waiting_kind is null or waiting_kind in ('cliente','equipe'));
