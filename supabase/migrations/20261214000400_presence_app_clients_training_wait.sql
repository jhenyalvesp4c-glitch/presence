-- "Aguardando confirmação" do treinamento: quando a pessoa perguntou os melhores horários ao cliente.
alter table presence_app.clients add column if not exists training_wait_at timestamptz;
