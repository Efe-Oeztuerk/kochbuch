-- Öffentlicher Betrieb: Tageslimits für die KI-Funktionen (Schutz vor Missbrauch und Kosten).
-- Gezählt wird pro Konto und Tag (kein Inhalt, keine IP-Adresse) und zusätzlich insgesamt pro Tag.
create table if not exists public.ai_usage (
  user_id uuid not null,            -- 0000… = Gesamtzähler aller Konten
  day date not null default current_date,
  kind text not null,
  n int not null default 0,
  primary key (user_id, day, kind)
);
alter table public.ai_usage enable row level security;  -- keine Policies: nur über use_quota() erreichbar

create or replace function public.use_quota(p_kind text, p_per_user int, p_global_cap int)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  nil uuid := '00000000-0000-0000-0000-000000000000';
  g int; u int;
begin
  if uid is null then return false; end if;
  delete from public.ai_usage where day < current_date - 3 and user_id = uid;
  insert into public.ai_usage as t (user_id, day, kind, n) values (nil, current_date, p_kind, 1)
    on conflict (user_id, day, kind) do update set n = t.n + 1 returning t.n into g;
  if g > p_global_cap then
    update public.ai_usage set n = n - 1 where user_id = nil and day = current_date and kind = p_kind;
    return false;
  end if;
  insert into public.ai_usage as t (user_id, day, kind, n) values (uid, current_date, p_kind, 1)
    on conflict (user_id, day, kind) do update set n = t.n + 1 returning t.n into u;
  if u > p_per_user then
    update public.ai_usage set n = n - 1 where user_id in (nil, uid) and day = current_date and kind = p_kind;
    return false;
  end if;
  return true;
end $$;
revoke all on function public.use_quota(text, int, int) from public, anon;
grant execute on function public.use_quota(text, int, int) to authenticated;
