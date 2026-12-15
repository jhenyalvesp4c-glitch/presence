-- De quem é a vez na tarefa: verificar (eu verifico), enviar (preciso enviar à equipe), retornar (falta responder o cliente).
-- Nulo = sem situação. A espera por cliente/equipe continua em waiting_kind.
alter table presence_app.tasks add column if not exists stage text check (stage in ('verificar','enviar','retornar'));
