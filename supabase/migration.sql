-- Add the fields used by the app without deleting existing data or columns.
alter table public.movimientos
  add column if not exists fecha date;

update public.movimientos
set fecha = created_at::date
where fecha is null
  and created_at is not null;

update public.movimientos
set fecha = current_date
where fecha is null;

alter table public.movimientos
  alter column fecha set default current_date,
  alter column fecha set not null;

alter table public.planificaciones
  add column if not exists conceptos jsonb not null default '[]'::jsonb,
  add column if not exists mes smallint,
  add column if not exists anio smallint;

-- The legacy per-concept columns are retained, but new plans store their
-- complete concepts array in `conceptos`.
alter table public.planificaciones
  alter column concepto drop not null,
  alter column monto drop not null,
  alter column tipo drop not null,
  alter column categoria drop not null;

create index if not exists movimientos_user_id_idx
  on public.movimientos (user_id);
create index if not exists planificaciones_user_id_idx
  on public.planificaciones (user_id);

grant select, insert, update, delete
  on public.movimientos, public.planificaciones to authenticated;
grant usage on schema public to authenticated;

alter table public.movimientos enable row level security;
alter table public.planificaciones enable row level security;

drop policy if exists movimientos_select_own on public.movimientos;
create policy movimientos_select_own on public.movimientos
  for select using ((select auth.uid()) = user_id);
drop policy if exists movimientos_insert_own on public.movimientos;
create policy movimientos_insert_own on public.movimientos
  for insert with check ((select auth.uid()) = user_id);
drop policy if exists movimientos_update_own on public.movimientos;
create policy movimientos_update_own on public.movimientos
  for update using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists movimientos_delete_own on public.movimientos;
create policy movimientos_delete_own on public.movimientos
  for delete using ((select auth.uid()) = user_id);

drop policy if exists movimientos_restrict_select_own on public.movimientos;
create policy movimientos_restrict_select_own on public.movimientos
  as restrictive for select using ((select auth.uid()) = user_id);
drop policy if exists movimientos_restrict_insert_own on public.movimientos;
create policy movimientos_restrict_insert_own on public.movimientos
  as restrictive for insert with check ((select auth.uid()) = user_id);
drop policy if exists movimientos_restrict_update_own on public.movimientos;
create policy movimientos_restrict_update_own on public.movimientos
  as restrictive for update using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists movimientos_restrict_delete_own on public.movimientos;
create policy movimientos_restrict_delete_own on public.movimientos
  as restrictive for delete using ((select auth.uid()) = user_id);

drop policy if exists planificaciones_select_own on public.planificaciones;
create policy planificaciones_select_own on public.planificaciones
  for select using ((select auth.uid()) = user_id);
drop policy if exists planificaciones_insert_own on public.planificaciones;
create policy planificaciones_insert_own on public.planificaciones
  for insert with check ((select auth.uid()) = user_id);
drop policy if exists planificaciones_update_own on public.planificaciones;
create policy planificaciones_update_own on public.planificaciones
  for update using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists planificaciones_delete_own on public.planificaciones;
create policy planificaciones_delete_own on public.planificaciones
  for delete using ((select auth.uid()) = user_id);

drop policy if exists planificaciones_restrict_select_own on public.planificaciones;
create policy planificaciones_restrict_select_own on public.planificaciones
  as restrictive for select using ((select auth.uid()) = user_id);
drop policy if exists planificaciones_restrict_insert_own on public.planificaciones;
create policy planificaciones_restrict_insert_own on public.planificaciones
  as restrictive for insert with check ((select auth.uid()) = user_id);
drop policy if exists planificaciones_restrict_update_own on public.planificaciones;
create policy planificaciones_restrict_update_own on public.planificaciones
  as restrictive for update using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists planificaciones_restrict_delete_own on public.planificaciones;
create policy planificaciones_restrict_delete_own on public.planificaciones
  as restrictive for delete using ((select auth.uid()) = user_id);
