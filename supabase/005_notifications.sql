alter table public.bookings drop constraint bookings_status_check;
alter table public.bookings add constraint bookings_status_check
  check (status in ('pending','approved','rejected','waitlisted','completed','cancelled'));
alter table public.bookings add column notified_at timestamptz;
