-- Aulas que explicam como o sistema funciona (para que serve, regras, exemplos), não só passo a passo.
alter table presence_app.learn_lessons add column if not exists concepts jsonb not null default '[]'::jsonb;
