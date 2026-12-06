-- Vários post-its por projeto, cada um com cor e título.
alter table presence_app.sticky_notes add column if not exists note_id text not null default 'main';
alter table presence_app.sticky_notes add column if not exists color text not null default 'amarelo';
alter table presence_app.sticky_notes add column if not exists title text not null default 'Lembretes';
alter table presence_app.sticky_notes add column if not exists created_at timestamptz not null default now();
drop index if exists presence_app.sticky_notes_uq;
create unique index if not exists sticky_notes_uq2 on presence_app.sticky_notes (user_id, project_id, note_id);
