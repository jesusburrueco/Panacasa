begin;

alter table public.subscription_plans
  add column if not exists features text[] not null default '{}';

comment on column public.subscription_plans.features is 'Ventajas del plan que se listan en su tarjeta.';
comment on column public.subscription_plans.price_cents is 'Cuota mensual del plan, en centimos.';

-- Si ya existe un plan con el mismo nombre se actualiza (conserva su id y las
-- suscripciones que lo usan); si no, se crea.
update public.subscription_plans set
  description = 'Recibe tus pedidos en casa de lunes a viernes.',
  max_breads = 0,
  delivery_frequency = 'mensual',
  price_cents = 690,
  delivery_days_of_week = array['lunes','martes','miercoles','jueves','viernes'],
  features = array['Lunes a viernes', 'Entregas a domicilio', 'Acceso a todo el catálogo'],
  promo_active = false,
  is_active = true
where name = 'PanAcasa Hogar';

insert into public.subscription_plans
  (name, description, max_breads, delivery_frequency, price_cents, delivery_days_of_week, breads_per_day, features, is_active)
select
  'PanAcasa Hogar',
  'Recibe tus pedidos en casa de lunes a viernes.',
  0, 'mensual', 690,
  array['lunes','martes','miercoles','jueves','viernes'],
  1,
  array['Lunes a viernes', 'Entregas a domicilio', 'Acceso a todo el catálogo'],
  true
where not exists (select 1 from public.subscription_plans where name = 'PanAcasa Hogar');

update public.subscription_plans set
  description = 'Recibe tus pedidos en casa todos los días, también el fin de semana.',
  max_breads = 0,
  delivery_frequency = 'mensual',
  price_cents = 990,
  delivery_days_of_week = array['lunes','martes','miercoles','jueves','viernes','sabado','domingo'],
  features = array['Lunes a domingo', 'Entregas a domicilio', 'Desayunos de fin de semana disponibles'],
  promo_active = false,
  is_active = true
where name = 'PanAcasa Hogar Plus';

insert into public.subscription_plans
  (name, description, max_breads, delivery_frequency, price_cents, delivery_days_of_week, breads_per_day, features, is_active)
select
  'PanAcasa Hogar Plus',
  'Recibe tus pedidos en casa todos los días, también el fin de semana.',
  0, 'mensual', 990,
  array['lunes','martes','miercoles','jueves','viernes','sabado','domingo'],
  1,
  array['Lunes a domingo', 'Entregas a domicilio', 'Desayunos de fin de semana disponibles'],
  true
where not exists (select 1 from public.subscription_plans where name = 'PanAcasa Hogar Plus');

-- El resto de planes (modelo anterior por barras) quedan inactivos; las
-- suscripciones que los usan siguen funcionando hasta que cambien de plan.
update public.subscription_plans
set is_active = false
where name not in ('PanAcasa Hogar', 'PanAcasa Hogar Plus');

-- ---------------------------------------------------------------------------
-- Categorias del catalogo
-- ---------------------------------------------------------------------------
update public.products
set category = case
  when category in ('dulce', 'bolleria') then 'bolleria'
  when category in ('desayunos', 'gourmet', 'empanadas', 'mercadito') then category
  else 'panaderia'
end;

alter table public.products
  drop constraint if exists products_category_check,
  add constraint products_category_check
    check (category in ('panaderia', 'bolleria', 'desayunos', 'gourmet', 'empanadas', 'mercadito'));

alter table public.products
  alter column category set default 'panaderia';

-- ---------------------------------------------------------------------------
-- Cobertura por codigo postal (sustituye a la gestion de zonas)
-- ---------------------------------------------------------------------------
create table if not exists public.service_postal_codes (
  postal_code text primary key,
  created_at timestamptz not null default now(),
  constraint service_postal_codes_format_check check (postal_code ~ '^[0-9]{5}$')
);

comment on table public.service_postal_codes is 'Codigos postales en los que hay reparto a domicilio.';

-- Se parte de los codigos de las zonas activas que ya existian.
insert into public.service_postal_codes (postal_code)
select distinct trim(code)
from public.delivery_zones z, unnest(z.postal_codes) as code
where z.is_active and trim(code) ~ '^[0-9]{5}$'
on conflict do nothing;

alter table public.service_postal_codes enable row level security;

create policy "Anyone can view service postal codes"
  on public.service_postal_codes for select
  using (true);

create policy "Admins can insert service postal codes"
  on public.service_postal_codes for insert
  with check (public.is_admin());

create policy "Admins can delete service postal codes"
  on public.service_postal_codes for delete
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Coordenadas de la direccion del cliente (mapa de direcciones del admin)
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists lat double precision,
  add column if not exists lng double precision;

alter table public.profiles
  drop constraint if exists profiles_lat_lng_check,
  add constraint profiles_lat_lng_check
    check (
      (lat is null and lng is null)
      or (lat between -90 and 90 and lng between -180 and 180)
    );

comment on column public.profiles.lat is 'Latitud de la direccion de entrega (geolocalizada por el admin).';
comment on column public.profiles.lng is 'Longitud de la direccion de entrega (geolocalizada por el admin).';

commit;
