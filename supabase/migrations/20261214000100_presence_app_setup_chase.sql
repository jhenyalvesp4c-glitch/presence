-- Cobranças da implantação: quantas vezes a pessoa cobrou o cliente numa etapa, quando, e (opcional) após quantos dias cobrar de novo.
alter table presence_app.client_setup
  add column if not exists chase_days integer check (chase_days is null or (chase_days between 1 and 30)),
  add column if not exists chase_msg text not null default '' check (char_length(chase_msg) <= 500),
  add column if not exists chase_log jsonb not null default '[]'::jsonb;
