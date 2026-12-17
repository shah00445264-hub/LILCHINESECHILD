-- Vet. Миграция для нового учебного проекта Supabase.
begin;

-- Служебные функции остаются вне схемы, опубликованной в Data API.
create schema vet_private;
revoke all on schema vet_private from public, anon, authenticated;
grant usage on schema vet_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'Владелец' check (char_length(btrim(name)) between 1 and 80),
  role text not null default 'owner' check (role in ('owner', 'vet')),
  unique (id, role)
);

create function vet_private.vet_new_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id) values (new.id);
  return new;
end;
$$;
revoke all on function vet_private.vet_new_profile() from public, anon, authenticated;
create trigger vet_create_profile after insert on auth.users
  for each row execute function vet_private.vet_new_profile();
insert into public.profiles(id) select id from auth.users on conflict do nothing;

create table public.pets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id),
  name text not null check (char_length(btrim(name)) between 1 and 40 and name ~ '[^[:space:]]'),
  species text not null check (species in ('Кошка', 'Собака')),
  breed text not null default '' check (char_length(breed) <= 60),
  age smallint not null check (age between 0 and 40),
  unique (id, owner_id)
);

create table public.clinics (
  id integer primary key,
  name text not null,
  address text not null
);
create table public.doctors (
  id uuid primary key,
  role text generated always as ('vet'::text) stored,
  name text not null,
  specialty text not null,
  clinic_id integer not null references public.clinics(id),
  foreign key (id, role) references public.profiles(id, role)
);
create table public.symptoms (
  id integer primary key,
  name text unique not null,
  urgent boolean not null default false
);

insert into public.clinics values (1, 'Учебная клиника Vet', 'ул. Садовая, 12');
insert into public.symptoms (id, name, urgent) values
  (1,'Судороги',true), (2,'Трудно дышит',true), (3,'Без сознания',true),
  (4,'Сильное кровотечение',true), (5,'Съел опасное',true),
  (6,'Рвота',false), (7,'Вялость',false), (8,'Не ест',false),
  (9,'Хромает',false), (10,'Зуд, кожа',false), (11,'Глаза',false), (12,'Кашель',false);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id),
  pet_id uuid not null,
  doctor_id uuid not null references public.doctors(id),
  starts_at timestamptz not null check (isfinite(starts_at)
    and extract(minute from starts_at at time zone 'UTC') in (0, 30)
    and extract(second from starts_at at time zone 'UTC') = 0),
  status text not null default 'pending' check (status in ('pending','confirmed')),
  comment text not null default '' check (char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  foreign key (pet_id, owner_id) references public.pets(id, owner_id),
  unique (doctor_id, starts_at),
  unique (pet_id, starts_at)
);
create index appointments_owner on public.appointments(owner_id, starts_at);

create table public.appointment_symptoms (
  appointment_id uuid not null references public.appointments(id) on delete cascade,
  symptom_id integer not null references public.symptoms(id),
  primary key (appointment_id, symptom_id)
);
create index pets_owner on public.pets(owner_id);
create index doctors_clinic on public.doctors(clinic_id);
create index appointments_pet_owner on public.appointments(pet_id, owner_id);
create index appointment_symptoms_symptom on public.appointment_symptoms(symptom_id);

alter table public.profiles enable row level security;
alter table public.pets enable row level security;
alter table public.clinics enable row level security;
alter table public.doctors enable row level security;
alter table public.symptoms enable row level security;
alter table public.appointments enable row level security;
alter table public.appointment_symptoms enable row level security;

revoke all on public.profiles, public.pets, public.clinics, public.doctors,
  public.symptoms, public.appointments, public.appointment_symptoms from public, anon, authenticated;
grant usage on schema public to authenticated, anon;
grant select on public.profiles, public.pets, public.clinics, public.doctors,
  public.symptoms, public.appointments, public.appointment_symptoms to authenticated;
grant insert (name, species, breed, age) on public.pets to authenticated;
grant update (starts_at, status), delete on public.appointments to authenticated;

create policy self_profile on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy directory_clinics on public.clinics for select to authenticated using (true);
create policy directory_doctors on public.doctors for select to authenticated using (true);
create policy directory_symptoms on public.symptoms for select to authenticated using (true);

create policy read_appointment on public.appointments for select to authenticated
  using (owner_id = (select auth.uid()) or doctor_id = (select auth.uid()));
create policy change_appointment on public.appointments for update to authenticated
  using (owner_id = (select auth.uid()) or doctor_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()) or doctor_id = (select auth.uid()));
create policy cancel_appointment on public.appointments for delete to authenticated
  using (owner_id = (select auth.uid()) and starts_at > now()
    and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'owner'));
create policy read_selected_symptoms on public.appointment_symptoms for select to authenticated
  using (exists (select 1 from public.appointments a where a.id = appointment_id));

create policy read_pet on public.pets for select to authenticated
  using (owner_id = (select auth.uid()) or exists (
    select 1 from public.appointments a where a.pet_id = pets.id and a.doctor_id = (select auth.uid())
  ));
create policy add_own_pet on public.pets for insert to authenticated
  with check (owner_id = (select auth.uid()) and exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'owner'
  ));

-- Перенос сбрасывает подтверждение. Врач меняет только статус.
create function vet_private.vet_guard_appointment() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.starts_at <= now() then
    raise exception 'past_slot' using errcode = '23514';
  end if;
  if tg_op = 'UPDATE' then
    if old.starts_at <= now() then
      raise exception 'past_slot' using errcode = '23514';
    end if;
    if old.owner_id = auth.uid() and exists (
      select 1 from public.profiles where id = auth.uid() and role = 'owner'
    ) then
      if new.status is distinct from old.status then
        raise exception 'owner_cannot_confirm' using errcode = '42501';
      end if;
      if new.starts_at is distinct from old.starts_at then
        new.status := 'pending';
      end if;
    elsif old.doctor_id = auth.uid() then
      if new.starts_at is distinct from old.starts_at or new.status <> 'confirmed' then
        raise exception 'doctor_can_only_confirm' using errcode = '42501';
      end if;
    else
      raise exception 'not_allowed' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function vet_private.vet_guard_appointment() from public, anon, authenticated;
create trigger vet_validate_appointment before insert or update on public.appointments
  for each row execute function vet_private.vet_guard_appointment();

-- У клиента нет INSERT на эти таблицы. Обе части записи создаются атомарно.
create function vet_private.book_appointment(
  p_pet uuid, p_doctor uuid, p_starts_at timestamptz, p_symptoms integer[], p_comment text default ''
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  created uuid;
begin
  if actor is null or not exists (
    select 1 from public.profiles where id = actor and role = 'owner'
  ) or not exists (
    select 1 from public.pets where id = p_pet and owner_id = actor
  ) then
    raise exception 'not_allowed' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_symptoms), 0) not between 1 and 12
    or cardinality(p_symptoms) <> (select count(*) from public.symptoms where id = any(p_symptoms)) then
    raise exception 'invalid_symptoms' using errcode = '23514';
  end if;
  insert into public.appointments (owner_id, pet_id, doctor_id, starts_at, comment)
    values (actor, p_pet, p_doctor, p_starts_at, p_comment) returning id into created;
  insert into public.appointment_symptoms(appointment_id, symptom_id)
    select created, unnest(p_symptoms);
  return created;
end;
$$;
revoke all on function vet_private.book_appointment(uuid, uuid, timestamptz, integer[], text)
  from public, anon, authenticated;
grant execute on function vet_private.book_appointment(uuid, uuid, timestamptz, integer[], text)
  to authenticated;

create function public.book_appointment(
  p_pet uuid, p_doctor uuid, p_starts_at timestamptz, p_symptoms integer[], p_comment text default ''
) returns uuid
language sql security invoker set search_path = '' as $$
  select vet_private.book_appointment(p_pet, p_doctor, p_starts_at, p_symptoms, p_comment);
$$;
revoke all on function public.book_appointment(uuid, uuid, timestamptz, integer[], text)
  from public, anon, authenticated;
grant execute on function public.book_appointment(uuid, uuid, timestamptz, integer[], text)
  to authenticated;

commit;
