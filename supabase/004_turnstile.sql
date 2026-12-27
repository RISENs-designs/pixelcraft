-- Run ONLY after the bot check works on the live site: closes the direct route around it.
revoke execute on function public.submit_booking from anon, authenticated;
grant execute on function public.submit_booking to service_role;
