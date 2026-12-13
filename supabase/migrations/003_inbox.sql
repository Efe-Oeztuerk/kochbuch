-- Posteingang: Rezepte, die andere Nutzer geschickt haben. Geschrieben wird nur von der Funktion send-recipe (service role).
create table if not exists public.inbox (
  id uuid primary key default gen_random_uuid(),
  to_user uuid not null references auth.users(id) on delete cascade,
  from_name text not null,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists inbox_to_user_idx on public.inbox(to_user);
alter table public.inbox enable row level security;
create policy "Eigener Posteingang lesen" on public.inbox for select to authenticated using ((select auth.uid()) = to_user);
create policy "Eigener Posteingang löschen" on public.inbox for delete to authenticated using ((select auth.uid()) = to_user);
