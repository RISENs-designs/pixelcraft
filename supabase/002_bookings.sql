create sequence public.booking_no;

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  name text not null check (char_length(name) between 2 and 100),
  email text not null check (email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' and char_length(email) <= 200),
  phone text not null check (phone ~ '^\+?[0-9 -]{10,16}$'),
  service text not null check (char_length(service) between 2 and 100),
  description text not null check (char_length(description) between 10 and 600),
  budget text not null default '' check (char_length(budget) <= 600),
  preferred_date date not null,
  preferred_time time not null,
  requirements text not null default '' check (char_length(requirements) <= 600),
  status text not null default 'pending' check (status in ('pending','approved','rejected','completed','cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now()
);
create index bookings_created_idx on public.bookings (created_at desc);

alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;
grant select, update, delete on public.bookings to authenticated;
create policy "admin bookings" on public.bookings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- The only way visitors can add a booking: validated, de-duplicated and rate limited.
create function public.submit_booking(
  p_name text, p_email text, p_phone text, p_service text, p_description text,
  p_budget text, p_date date, p_time time, p_requirements text
) returns text language plpgsql security definer set search_path = '' as $$
declare ref text;
begin
  if p_date is null or p_date < (now() at time zone 'Asia/Kolkata')::date then
    raise exception 'Please choose today or a later date.';
  end if;
  select b.reference into ref from public.bookings b
    where lower(b.email) = lower(trim(p_email)) and b.description = trim(p_description)
      and b.created_at > now() - interval '1 day' limit 1;
  if ref is not null then return ref; end if;
  if (select count(*) from public.bookings where lower(email) = lower(trim(p_email)) and created_at > now() - interval '1 day') >= 3
     or (select count(*) from public.bookings where created_at > now() - interval '1 hour') >= 20 then
    raise exception 'Too many requests right now. Please contact us on WhatsApp.';
  end if;
  ref := 'PC-' || to_char(now() at time zone 'Asia/Kolkata', 'YYYY') || '-' || lpad(nextval('public.booking_no')::text, 3, '0');
  insert into public.bookings (reference, name, email, phone, service, description, budget, preferred_date, preferred_time, requirements)
  values (ref, trim(p_name), trim(p_email), trim(p_phone), trim(p_service), trim(p_description), coalesce(trim(p_budget), ''), p_date, p_time, coalesce(trim(p_requirements), ''));
  return ref;
end $$;
revoke execute on function public.submit_booking from public;
grant execute on function public.submit_booking to anon, authenticated;
