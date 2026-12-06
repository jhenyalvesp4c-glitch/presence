-- Quando o aviso (anotação) de uma etapa da implantação foi escrito.
alter table presence_app.client_setup add column if not exists note_at timestamptz;
update presence_app.client_setup set note_at = updated_at where note <> '' and note_at is null;
