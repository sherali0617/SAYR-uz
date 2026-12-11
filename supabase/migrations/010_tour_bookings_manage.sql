-- SAYR Step 3: Tour Bookings Cancellation + Seats Restore + Status Management (Idempotent)

drop policy if exists "Users cancel own bookings" on public.tour_bookings;
create policy "Users cancel own bookings" on public.tour_bookings
  for delete using (auth.uid() = user_id);

create or replace function public.handle_tour_booking_cancelled()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.tours
  set seats_left = least(seats_total, seats_left + old.seats)
  where id = old.tour_id;
  return old;
end;
$$;

drop trigger if exists on_tour_booking_deleted on public.tour_bookings;
create trigger on_tour_booking_deleted
  after delete on public.tour_bookings
  for each row execute procedure public.handle_tour_booking_cancelled();

notify pgrst, 'reload schema';
