-- Posteingang: Status und Absender, damit man unter „Gesendet" sieht, was zugestellt, angenommen oder abgelehnt wurde.
alter table public.inbox add column if not exists from_user uuid references auth.users(id) on delete set null;
alter table public.inbox add column if not exists to_name text;
alter table public.inbox add column if not exists status text not null default 'zugestellt' check (status in ('zugestellt','angenommen','abgelehnt'));
create index if not exists inbox_from_user_idx on public.inbox(from_user);

-- Absender sehen ihre gesendeten Rezepte und können sie zurückziehen (löschen).
create policy "Gesendetes lesen" on public.inbox for select to authenticated using ((select auth.uid()) = from_user);
create policy "Gesendetes zurückziehen" on public.inbox for delete to authenticated using ((select auth.uid()) = from_user);

-- Empfänger dürfen nur den Status ändern (annehmen / ablehnen), sonst nichts.
revoke update on public.inbox from authenticated, anon;
grant update (status) on public.inbox to authenticated;
create policy "Status setzen" on public.inbox for update to authenticated
  using ((select auth.uid()) = to_user) with check ((select auth.uid()) = to_user);
