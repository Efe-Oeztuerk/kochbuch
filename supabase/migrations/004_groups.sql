-- Gruppen: gemeinsame Rezeptsammlungen. Jeder darf in seine Gruppen legen und lesen,
-- löschen nur die eigenen Einträge (oder der Gruppenbesitzer). Mitglieder hinzufügen macht die Funktion group-add.
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.group_members (
  group_id uuid not null references public.groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
create table if not exists public.group_recipes (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.groups(id) on delete cascade,
  added_by uuid not null default auth.uid() references auth.users(id) on delete cascade,
  added_name text not null,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists group_members_user_idx on public.group_members(user_id);
create index if not exists group_recipes_group_idx on public.group_recipes(group_id);

create or replace function public.is_group_member(gid uuid) returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from public.group_members where group_id = gid and user_id = auth.uid()) $$;
create or replace function public.is_group_owner(gid uuid) returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from public.groups where id = gid and owner = auth.uid()) $$;

-- Besitzer wird automatisch Mitglied
create or replace function public.group_add_owner() returns trigger
language plpgsql security definer set search_path = public as $$
declare u record; n text;
begin
  select email, raw_user_meta_data into u from auth.users where id = new.owner;
  n := coalesce(nullif(u.raw_user_meta_data->>'name',''), case when u.email like '%@nutzer.kochbuch.app' then split_part(u.email,'@',1) else u.email end);
  insert into public.group_members(group_id, user_id, display_name) values (new.id, new.owner, left(n,60));
  return new;
end $$;
drop trigger if exists group_add_owner_t on public.groups;
create trigger group_add_owner_t after insert on public.groups for each row execute function public.group_add_owner();

alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.group_recipes enable row level security;

create policy "Gruppe lesen" on public.groups for select to authenticated using (public.is_group_member(id));
create policy "Gruppe anlegen" on public.groups for insert to authenticated with check ((select auth.uid()) = owner);
create policy "Gruppe ändern" on public.groups for update to authenticated using ((select auth.uid()) = owner) with check ((select auth.uid()) = owner);
create policy "Gruppe löschen" on public.groups for delete to authenticated using ((select auth.uid()) = owner);

create policy "Mitglieder lesen" on public.group_members for select to authenticated using (public.is_group_member(group_id));
create policy "Austreten oder entfernen" on public.group_members for delete to authenticated
  using ((select auth.uid()) = user_id or public.is_group_owner(group_id));

create policy "Gruppenrezepte lesen" on public.group_recipes for select to authenticated using (public.is_group_member(group_id));
create policy "In Gruppe legen" on public.group_recipes for insert to authenticated
  with check ((select auth.uid()) = added_by and public.is_group_member(group_id));
create policy "Eigenes oder als Besitzer löschen" on public.group_recipes for delete to authenticated
  using ((select auth.uid()) = added_by or public.is_group_owner(group_id));
