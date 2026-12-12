-- Banco de música: tabla "latido" para que Supabase no pause el proyecto por inactividad.
-- La tarea diaria "Mantener Supabase activo" (repositorio privado guia-musica-respaldos) escribe la fecha en la
-- única fila y después la lee para confirmar el cambio. No tiene nada que ver con las marcas.
-- Se corre en el editor SQL de Supabase (SQL Editor → New query → pegar → Run). Se puede correr más de una vez.

create table if not exists public.latido (
  id smallint primary key default 1,
  ultimo timestamptz not null default now(),
  corrida text,
  constraint latido_una_fila check (id = 1)
);

comment on table public.latido is 'Latido diario de la tarea que evita que el proyecto se pause. Una sola fila.';

insert into public.latido (id) values (1) on conflict (id) do nothing;

-- Reglas por fila activadas y sin ninguna regla: anon y authenticated no ven ni cambian nada.
alter table public.latido enable row level security;

-- Permisos explícitos (el proyecto no expone tablas nuevas automáticamente):
-- nada para anon ni authenticated; solo la clave secreta (service_role) puede leer y actualizar.
revoke all on table public.latido from anon, authenticated, public;
grant usage on schema public to service_role;
grant select, update on table public.latido to service_role;

-- Que la API de datos vea la tabla nueva enseguida.
notify pgrst, 'reload schema';
