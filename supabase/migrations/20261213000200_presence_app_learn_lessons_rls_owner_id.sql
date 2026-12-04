-- learn_lessons: mesma regra das demais tabelas do app (dono = presence_app.owner_id()).
drop policy if exists "sem login: dono fixo" on presence_app.learn_lessons;
drop policy if exists "dono: linhas próprias" on presence_app.learn_lessons;
create policy "dono: linhas próprias" on presence_app.learn_lessons for all to authenticated
  using (user_id = (select presence_app.owner_id())) with check (user_id = (select presence_app.owner_id()));
