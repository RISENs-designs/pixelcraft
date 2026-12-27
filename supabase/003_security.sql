-- Owner powers need the password AND a verified authenticator code (aal2).
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select coalesce(auth.jwt()->>'aal', '') = 'aal2'
  and exists (select 1 from public.admins where user_id = auth.uid()) $$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
revoke all on public.admins from anon, authenticated;
revoke insert, update, delete, truncate on public.project_categories, public.projects, public.project_media from anon;
revoke all on sequence public.booking_no from anon, authenticated;

-- Stricter email rule: blocks addresses that smuggle extra fields into mail links.
alter table public.bookings drop constraint bookings_email_check;
alter table public.bookings add constraint bookings_email_check
  check (email ~ '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' and char_length(email) <= 200);
alter table public.bookings add constraint bookings_notes_length check (char_length(notes) <= 2000);
