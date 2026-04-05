-- ============================================================
-- Village Canopy — Supabase PostgreSQL Schema (v2)
-- Kumbalanghi Island, Kochi, Kerala — Eco-Tourism Homestay
-- Address: Kallancherry Road, Kumbalanghi, Kochi - 682007
-- ============================================================

create extension if not exists "uuid-ossp";
create extension if not exists btree_gist; -- for overlap constraint on bookings

-- ─── USERS ────────────────────────────────────────────────
create table public.users (
  id           uuid primary key default uuid_generate_v4(),
  email        text unique not null,
  full_name    text not null,
  phone        text,
  country      text,
  role         text not null default 'guest'
                 check (role in ('guest', 'admin')),
  created_at   timestamptz default now()
);

-- ─── ROOMS ────────────────────────────────────────────────
-- Village Canopy is a small intimate homestay.
-- A small number of rooms, all doubles, backwater or garden facing.
create table public.rooms (
  id             uuid primary key default uuid_generate_v4(),
  name           text not null,
  description    text,
  max_guests     integer not null default 2,
  base_price_inr numeric not null,
  view_type      text check (view_type in ('backwater', 'garden')),
  images         text[] default '{}',
  amenities      text[] default '{}',
  is_active      boolean default true,
  created_at     timestamptz default now()
);

insert into public.rooms (name, description, max_guests, base_price_inr, view_type, amenities) values
  (
    'Backwater Room 1',
    'Cozy double room with a private sit-out directly overlooking the Kumbalanghi backwaters.',
    2, 2800, 'backwater',
    ARRAY['AC', 'Hot water', 'Backwater view', 'Private sit-out', 'Free WiFi', 'Flat-screen TV', 'Free toiletries']
  ),
  (
    'Backwater Room 2',
    'Double room facing the backwaters, with a small verandah and access to the lawn.',
    2, 2800, 'backwater',
    ARRAY['AC', 'Hot water', 'Backwater view', 'Verandah', 'Free WiFi', 'Flat-screen TV', 'Free toiletries']
  ),
  (
    'Garden Room',
    'Comfortable double room overlooking the tropical garden. Ideal for a quiet retreat.',
    2, 2400, 'garden',
    ARRAY['AC', 'Hot water', 'Garden view', 'Free WiFi', 'Flat-screen TV', 'Free toiletries']
  );

-- ─── ROOM BOOKINGS ────────────────────────────────────────
create table public.room_bookings (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references public.users(id),
  room_id         uuid references public.rooms(id),
  check_in        date not null,
  check_out       date not null,
  guests          integer not null default 1 check (guests >= 1),
  -- Pricing (INR always — display conversion is frontend-only)
  price_per_night numeric not null,
  season_factor   numeric not null default 1.0,
  total_amount    numeric not null,
  -- Booking state
  status          text not null default 'pending'
                    check (status in ('pending', 'confirmed', 'cancelled', 'completed')),
  payment_status  text not null default 'unpaid'
                    check (payment_status in ('unpaid', 'paid', 'refunded')),
  payment_ref     text,
  cancellation_reason text,
  notes           text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now(),
  constraint check_out_after_check_in check (check_out > check_in),
  -- Prevent double-booking the same room on overlapping dates
  constraint room_no_overlap exclude using gist (
    room_id with =,
    daterange(check_in, check_out, '[)') with &&
  )
);

-- ─── MEAL PREFERENCES ─────────────────────────────────────
-- Kerala home cooking is central to the Village Canopy experience.
-- Guests specify preferences per meal, per day of their booking.
-- Seafood (Karimeen, prawns, crabs) can be requested — the chef
-- cooks the day's fresh catch to order.
create table public.meal_preferences (
  id              uuid primary key default uuid_generate_v4(),
  room_booking_id uuid references public.room_bookings(id) on delete cascade,
  meal_date       date not null,
  meal_type       text not null check (meal_type in ('breakfast', 'lunch', 'tea/snacks', 'dinner')),
  preference      text not null check (preference in ('veg', 'non-veg')),
  -- e.g. "Karimeen fry", "Prawn curry", "Crab roast"
  seafood_request text,
  special_notes   text,
  created_at      timestamptz default now()
);

-- ─── ACTIVITIES ───────────────────────────────────────────
-- Activities rooted in the real life and landscape of
-- Kumbalanghi — India's first model eco-tourism village.
create table public.activities (
  id                uuid primary key default uuid_generate_v4(),
  name              text not null,
  description       text,
  category          text not null check (category in (
                      'backwater',  -- canoe ride, boat ride, Chinese net fishing, rod fishing
                      'village',    -- coir making, basket weaving, broom making, beedi rolling, clam picking
                      'nature'      -- mangrove walk, bird watching, paddy field walk
                    )),
  duration_minutes  integer,
  price_per_person  numeric not null default 0,
                      -- 0 = complimentary, included in the stay
  max_participants  integer default 10,
  is_active         boolean default true,
  notes             text,           -- timing tips, seasonal notes
  created_at        timestamptz default now()
);

insert into public.activities (name, description, category, duration_minutes, price_per_person, max_participants, notes) values
  (
    'Canoe ride through mangroves',
    'A peaceful canoe journey through the mangrove channels surrounding Kumbalanghi island. '
    'Home to rich aquatic life and indigenous birds — egrets, kingfishers, and herons are commonly spotted.',
    'backwater', 60, 350, 6,
    'Best early morning or late afternoon. Guided by a local boatman. Life jackets provided.'
  ),
  (
    'Chinese net fishing',
    'The iconic Chinese fishing nets (Cheena vala) have been part of Kumbalanghi since the 15th century. '
    'Join the fishermen as they operate the huge counterbalanced nets after sunset, '
    'using electric light to lure prawns and small fish.',
    'backwater', 45, 250, 8,
    'Operated after sunset. Two persons per net. Your catch can be taken to the kitchen.'
  ),
  (
    'Backwater boat ride',
    'A leisurely ride on a traditional wooden country boat across the Kumbalanghi backwaters. '
    'Enjoy open water, paddy field edges, and the quiet village skyline at your own pace.',
    'backwater', 45, 200, 8,
    'Departs from the property jetty. Life jackets provided.'
  ),
  (
    'Karimeen fishing',
    'Cast a rod into the backwaters and try your luck catching Karimeen (pearl spot) — '
    'the prized fish of the Kerala backwaters. Your catch can be cooked by our chef.',
    'backwater', 90, 300, 4,
    'Rods provided. Best between 6–9 AM and 4–7 PM.'
  ),
  (
    'Village tour',
    'A guided walk through Kumbalanghi village. Watch — and try — traditional crafts: '
    'coir rope making, coconut-leaf broom making, hand-woven cane basket making, and beedi rolling. '
    'All practised by local families as their daily livelihood.',
    'village', 90, 0, 10,
    'Complimentary. Departs at 8 AM or 3 PM. Led by a local village guide.'
  ),
  (
    'Mangrove and paddy field walk',
    'An easy guided trail through the mangrove patches and paddy fields that surround the island. '
    'Learn about the local ecology, birdlife, and how villagers farm rice alongside the backwaters.',
    'nature', 75, 0, 10,
    'Complimentary. Morning walks only. Mosquito repellent recommended.'
  ),
  (
    'Bird watching',
    'Kumbalanghis mangroves attract a variety of resident and migratory birds — '
    'kingfishers, egrets, cormorants, herons, and more in season. '
    'A local guide accompanies the walk; binoculars available.',
    'nature', 90, 150, 6,
    'Best at dawn (6–7:30 AM). Peak season: Oct to March for migratory birds.'
  );

-- ─── ACTIVITY BOOKINGS ────────────────────────────────────
create table public.activity_bookings (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references public.users(id),
  -- Linked to a room booking when the guest is staying over,
  -- but nullable to support walk-in day visitors.
  room_booking_id uuid references public.room_bookings(id),
  activity_id     uuid references public.activities(id),
  activity_date   date not null,
  preferred_time  time,
  participants    integer not null default 1 check (participants >= 1),
  total_amount    numeric not null default 0,
  status          text not null default 'pending'
                    check (status in ('pending', 'confirmed', 'cancelled')),
  notes           text,
  created_at      timestamptz default now()
);

-- ─── REVIEWS ──────────────────────────────────────────────
create table public.reviews (
  id              uuid primary key default uuid_generate_v4(),
  room_booking_id uuid references public.room_bookings(id),
  user_id         uuid references public.users(id),
  rating          integer not null check (rating between 1 and 5),
  title           text,
  body            text,
  is_published    boolean default false,
  created_at      timestamptz default now()
);

-- ─── CURRENCIES ───────────────────────────────────────────
-- All prices stored in INR. Currency table for display conversion only.
create table public.currencies (
  code          text primary key,
  name          text not null,
  symbol        text not null,
  exchange_rate numeric not null default 1.0,
  last_updated  timestamptz default now()
);

insert into public.currencies (code, name, symbol, exchange_rate) values
  ('INR', 'Indian Rupee',      '₹',   1.0),
  ('USD', 'US Dollar',         '$',   0.012),
  ('EUR', 'Euro',              '€',   0.011),
  ('GBP', 'British Pound',     '£',   0.0095),
  ('AED', 'UAE Dirham',        'د.إ', 0.044),
  ('SGD', 'Singapore Dollar',  'S$',  0.016),
  ('AUD', 'Australian Dollar', 'A$',  0.018);

-- ─── PRICING SEASONS ──────────────────────────────────────
-- Kochi tourism peaks in the dry winter season (Oct–Feb).
-- Monsoon (Jun–Sep) is quieter and discounted.
create table public.pricing_seasons (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  start_month integer not null check (start_month between 1 and 12),
  end_month   integer not null check (end_month between 1 and 12),
  factor      numeric not null default 1.0,
  description text
);

insert into public.pricing_seasons (name, start_month, end_month, factor, description) values
  ('Peak season', 10, 2,  1.25, 'Oct–Feb: dry season, peak tourist footfall in Kochi'),
  ('Summer',       3, 5,  1.0,  'Mar–May: standard rates'),
  ('Monsoon',      6, 9,  0.85, 'Jun–Sep: lush and green, quieter — discounted rates');

-- ─── TRAVEL POINTS ────────────────────────────────────────
-- Reference data for how guests reach Kumbalanghi.
create table public.travel_points (
  id               uuid primary key default uuid_generate_v4(),
  name             text not null,
  type             text not null check (type in ('airport', 'railway', 'bus', 'ferry')),
  distance_km      numeric,
  duration_minutes integer,
  directions       text,
  notes            text
);

insert into public.travel_points (name, type, distance_km, duration_minutes, directions, notes) values
  (
    'Cochin International Airport',
    'airport', 40, 60,
    'Take NH 966 towards Kochi city, then head south to Kumbalanghi island via Punnamada Road. '
    'Pre-booked taxis and app cabs are available at the arrivals hall.',
    'Nearest international airport. Well connected to all major Indian cities and Gulf destinations.'
  ),
  (
    'Ernakulam Junction (South) Railway Station',
    'railway', 12, 30,
    'Take an auto-rickshaw or cab from Ernakulam South to Kumbalanghi '
    '(approx. ₹150–200 by auto, ₹300–350 by cab). '
    'Alternatively, take a ferry from Fort Kochi jetty — the most scenic approach.',
    'Mainline trains to Kochi stop here. Pre-book a cab to avoid fare negotiation on arrival.'
  ),
  (
    'Vytilla Mobility Hub',
    'bus', 10, 25,
    'KSRTC and private buses from Vytilla hub go directly to Kumbalanghi. '
    'Alight at Kumbalanghi bus stop — the property is a 5-minute auto ride from there.',
    'Main bus interchange for Kochi. Buses run frequently throughout the day.'
  ),
  (
    'Kumbalanghi Ferry (from Fort Kochi)',
    'ferry', 6, 20,
    'KSWTD ferries run between Fort Kochi jetty and Kumbalanghi jetty. '
    'The most authentic and scenic way to arrive — glide past Chinese fishing nets and mangroves.',
    'Check KSWTD schedule before travel. Last ferry timing varies by season. '
    'Fare is nominal (under ₹20). The property is a short walk from the jetty.'
  );

-- ─── CHAT LOGS ────────────────────────────────────────────
create table public.chat_logs (
  id         uuid primary key default uuid_generate_v4(),
  session_id text not null,
  user_id    uuid references public.users(id),
  role       text not null check (role in ('user', 'assistant')),
  content    text not null,
  created_at timestamptz default now()
);

-- ─── ROW LEVEL SECURITY ───────────────────────────────────
alter table public.users             enable row level security;
alter table public.room_bookings     enable row level security;
alter table public.meal_preferences  enable row level security;
alter table public.activity_bookings enable row level security;
alter table public.reviews           enable row level security;
alter table public.chat_logs         enable row level security;

-- Guests see and modify only their own rows
create policy "users_select_own"   on public.users for select using (auth.uid() = id);
create policy "users_update_own"   on public.users for update using (auth.uid() = id);

create policy "room_bookings_select_own" on public.room_bookings
  for select using (auth.uid() = user_id);
create policy "room_bookings_insert_own" on public.room_bookings
  for insert with check (auth.uid() = user_id);

create policy "meal_prefs_select" on public.meal_preferences for select
  using (exists (
    select 1 from public.room_bookings rb
    where rb.id = room_booking_id and rb.user_id = auth.uid()
  ));
create policy "meal_prefs_insert" on public.meal_preferences for insert
  with check (exists (
    select 1 from public.room_bookings rb
    where rb.id = room_booking_id and rb.user_id = auth.uid()
  ));

create policy "activity_bookings_select_own" on public.activity_bookings
  for select using (auth.uid() = user_id);
create policy "activity_bookings_insert_own" on public.activity_bookings
  for insert with check (auth.uid() = user_id);

-- Public read on reference tables
create policy "rooms_public_read"       on public.rooms          for select using (true);
create policy "activities_public_read"  on public.activities     for select using (true);
create policy "reviews_public_read"     on public.reviews        for select using (is_published = true);
create policy "currencies_public_read"  on public.currencies     for select using (true);
create policy "travel_public_read"      on public.travel_points  for select using (true);
create policy "seasons_public_read"     on public.pricing_seasons for select using (true);

-- ─── INDEXES ──────────────────────────────────────────────
create index idx_room_bookings_user      on public.room_bookings(user_id);
create index idx_room_bookings_room      on public.room_bookings(room_id);
create index idx_room_bookings_dates     on public.room_bookings(check_in, check_out);
create index idx_room_bookings_status    on public.room_bookings(status);
create index idx_meal_prefs_booking      on public.meal_preferences(room_booking_id);
create index idx_meal_prefs_date         on public.meal_preferences(meal_date);
create index idx_activity_bookings_user  on public.activity_bookings(user_id);
create index idx_activity_bookings_date  on public.activity_bookings(activity_date);
create index idx_chat_logs_session       on public.chat_logs(session_id);

-- ─── UPDATED_AT TRIGGER ───────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_room_bookings_updated_at
  before update on public.room_bookings
  for each row execute procedure public.set_updated_at();