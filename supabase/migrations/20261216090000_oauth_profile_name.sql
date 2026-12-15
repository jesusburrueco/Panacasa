-- Login con Google: el nombre puede llegar como "full_name" o "name".
-- Se toma el
-- primero disponible al crear el perfil.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'full_name', ''),
      nullif(new.raw_user_meta_data ->> 'name', '')
    ),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
