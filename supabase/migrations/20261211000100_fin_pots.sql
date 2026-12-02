-- Financeiro → Cofrinhos: dinheiro separado (Nubank, Mercado Pago…) para o que vai sair ao longo dos meses.
-- Dado sensível: só quem está logado, só nas próprias linhas; sem acesso para `anon`.
create table if not exists presence_app.fin_pots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default presence_app.owner_id(),
  name text not null check (char_length(name) between 1 and 80),
  bank text not null default '' check (char_length(bank) <= 60),
  kind text not null default 'livre' check (kind in ('parcelas','mensal','livre')),
  target numeric(14,2) check (target is null or target >= 0),
  per_month numeric(14,2) check (per_month is null or per_month >= 0),
  start_ym text check (start_ym is null or start_ym ~ '^[0-9]{4}-[0-9]{2}$'),
  card_id text,
  note text not null default '' check (char_length(note) <= 500),
  position integer not null default 0,
  closed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists fin_pots_user_idx on presence_app.fin_pots (user_id, closed, position);

-- Cada linha é um movimento do cofrinho:
--  deposito = dinheiro que entrou (de uma conta, rendimento, valor que já estava guardado);
--  conta    = o que vai sair num mês (parcela, conta de casa…), 'reservado' até ser pago;
--  previsto = dinheiro que ainda vai entrar (ex.: o que o marido vai transferir), 'reservado' até chegar.
create table if not exists presence_app.fin_pot_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default presence_app.owner_id(),
  pot_id uuid not null references presence_app.fin_pots(id) on delete cascade,
  kind text not null check (kind in ('deposito','conta','previsto')),
  ym text check (ym is null or ym ~ '^[0-9]{4}-[0-9]{2}$'),
  entry_date date,
  amount numeric(14,2) not null check (amount > 0),
  status text not null default 'reservado' check (status in ('reservado','pago')),
  paid_on date,
  label text not null default '' check (char_length(label) <= 120),
  from_account_id text,
  created_at timestamptz not null default now()
);
create index if not exists fin_pot_entries_idx on presence_app.fin_pot_entries (user_id, pot_id, ym);

alter table presence_app.fin_pots enable row level security;
alter table presence_app.fin_pot_entries enable row level security;
drop policy if exists fin_pots_owner on presence_app.fin_pots;
create policy fin_pots_owner on presence_app.fin_pots for all to authenticated using (user_id = (select presence_app.owner_id())) with check (user_id = (select presence_app.owner_id()));
drop policy if exists fin_pot_entries_owner on presence_app.fin_pot_entries;
create policy fin_pot_entries_owner on presence_app.fin_pot_entries for all to authenticated using (user_id = (select presence_app.owner_id())) with check (user_id = (select presence_app.owner_id()));
revoke all on presence_app.fin_pots, presence_app.fin_pot_entries from anon;
grant select, insert, update, delete on presence_app.fin_pots, presence_app.fin_pot_entries to authenticated;
