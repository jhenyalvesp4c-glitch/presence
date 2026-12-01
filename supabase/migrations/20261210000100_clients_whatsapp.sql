-- Link do grupo do WhatsApp de cada cliente (convite do grupo ou wa.me), aberto por um ícone no card.
alter table presence_app.clients add column if not exists whatsapp_url text check (whatsapp_url is null or char_length(whatsapp_url) <= 300);
