-- Tipo de espera de um passo da implantação: aguardando o cliente ou a equipe, com um motivo curto opcional.
alter table presence_app.client_setup
  add column if not exists wait_kind text check (wait_kind is null or wait_kind in ('cliente','equipe')),
  add column if not exists wait_reason text not null default '';
