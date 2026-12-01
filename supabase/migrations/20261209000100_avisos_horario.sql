-- Data e hora em que cada aviso foi escrito: aviso da etapa/frente (tasks.description) e aviso geral do polo (clients.notes).
-- Um gatilho grava o momento sempre que o texto muda (qualquer tela), e limpa quando o aviso é apagado.
alter table presence_app.tasks add column if not exists description_at timestamptz;
alter table presence_app.clients add column if not exists notes_at timestamptz;

create or replace function presence_app.stamp_task_description() returns trigger language plpgsql set search_path = presence_app, pg_temp as $$
begin
  if tg_op = 'INSERT' then
    new.description_at := case when coalesce(btrim(new.description), '') <> '' then now() else null end;
  elsif new.description is distinct from old.description then
    new.description_at := case when coalesce(btrim(new.description), '') <> '' then now() else null end;
  end if;
  return new;
end $$;

create or replace function presence_app.stamp_client_notes() returns trigger language plpgsql set search_path = presence_app, pg_temp as $$
begin
  if tg_op = 'INSERT' then
    new.notes_at := case when coalesce(btrim(new.notes), '') <> '' then now() else null end;
  elsif new.notes is distinct from old.notes then
    new.notes_at := case when coalesce(btrim(new.notes), '') <> '' then now() else null end;
  end if;
  return new;
end $$;

drop trigger if exists trg_stamp_task_description on presence_app.tasks;
create trigger trg_stamp_task_description before insert or update of description on presence_app.tasks for each row execute function presence_app.stamp_task_description();
drop trigger if exists trg_stamp_client_notes on presence_app.clients;
create trigger trg_stamp_client_notes before insert or update of notes on presence_app.clients for each row execute function presence_app.stamp_client_notes();

-- avisos que já existem: sem data conhecida; usa a última atualização como melhor palpite
update presence_app.clients set notes_at = coalesce(updated_at, now()) where coalesce(btrim(notes), '') <> '' and notes_at is null;
