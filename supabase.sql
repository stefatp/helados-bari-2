-- Cambiá el email por el del dueño antes de ejecutar
create table config (id int primary key, data jsonb not null);
alter table config enable row level security;
create policy "leer" on config for select using (true);
create policy "dueno" on config for all to authenticated
  using (auth.jwt()->>'email' = 'dueno@ejemplo.com')
  with check (auth.jwt()->>'email' = 'dueno@ejemplo.com');
alter publication supabase_realtime add table config;
