-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. TRIPS TABLE
create table trips (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  start_date date,
  end_date date,
  invite_code text unique default substr(md5(random()::text), 0, 7),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_by uuid references auth.users(id)
);

-- 2. TRIP MEMBERS TABLE (Join table for users <-> trips)
create table trip_members (
  trip_id uuid references trips(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  role text default 'member' check (role in ('admin', 'member')),
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (trip_id, user_id)
);

-- 3. ITINERARY ITEMS TABLE
create table itinerary_items (
  id uuid default uuid_generate_v4() primary key,
  trip_id uuid references trips(id) on delete cascade not null,
  day_date date not null,
  time time not null,
  title text not null,
  icon text default '📍',
  location_url text,
  is_completed boolean default false,
  created_by uuid references auth.users(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. EXPENSES TABLE
create table expenses (
  id uuid default uuid_generate_v4() primary key,
  trip_id uuid references trips(id) on delete cascade not null,
  payer_id uuid references auth.users(id),
  amount numeric(10, 2) not null,
  category text not null,
  description text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. PACKING ITEMS TABLE
create table packing_items (
  id uuid default uuid_generate_v4() primary key,
  trip_id uuid references trips(id) on delete cascade not null,
  category text not null default 'General',
  item_name text not null,
  is_checked boolean default false,
  added_by uuid references auth.users(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ENABLE ROW LEVEL SECURITY
alter table trips enable row level security;
alter table trip_members enable row level security;
alter table itinerary_items enable row level security;
alter table expenses enable row level security;
alter table packing_items enable row level security;

-- POLICIES

-- Helper function to check if user is a member of the trip
create or replace function is_trip_member(trip_id uuid)
returns boolean as $$
begin
  return exists (
    select 1 from trip_members
    where trip_members.trip_id = $1
    and trip_members.user_id = auth.uid()
  );
end;
$$ language plpgsql security definer;

-- Trips: Visible to members. Creators can insert.
create policy "Trips are visible to members"
  on trips for select
  using (
    auth.uid() = created_by or 
    exists (select 1 from trip_members where trip_id = trips.id and user_id = auth.uid())
  );

create policy "Users can create trips"
  on trips for insert
  with check (auth.uid() = created_by);

-- Trip Members: Users can see members of their trips.
create policy "Members can view other members"
  on trip_members for select
  using ( is_trip_member(trip_id) );

create policy "Users can join trips"
  on trip_members for insert
  with check (auth.uid() = user_id);

-- Itinerary: Visible and editable by trip members
create policy "Itinerary visible to members"
  on itinerary_items for select
  using (exists (
    select 1 from trip_members 
    where trip_members.trip_id = itinerary_items.trip_id 
    and trip_members.user_id = auth.uid()
  ));

create policy "Members can add itinerary items"
  on itinerary_items for insert
  with check (exists (
    select 1 from trip_members 
    where trip_members.trip_id = itinerary_items.trip_id 
    and trip_members.user_id = auth.uid()
  ));

create policy "Members can update itinerary items"
  on itinerary_items for update
  using (exists (
    select 1 from trip_members 
    where trip_members.trip_id = itinerary_items.trip_id 
    and trip_members.user_id = auth.uid()
  ));

-- Expenses: Visible and editable by trip members
create policy "Expenses visible to members"
  on expenses for select
  using (exists (
    select 1 from trip_members 
    where trip_members.trip_id = expenses.trip_id 
    and trip_members.user_id = auth.uid()
  ));

create policy "Members can add expenses"
  on expenses for insert
  with check (exists (
    select 1 from trip_members 
    where trip_members.trip_id = expenses.trip_id 
    and trip_members.user_id = auth.uid()
  ));

-- Packing List: Visible and editable by trip members
create policy "Packing list visible to members"
  on packing_items for select
  using (exists (
    select 1 from trip_members 
    where trip_members.trip_id = packing_items.trip_id 
    and trip_members.user_id = auth.uid()
  ));

create policy "Members can manage packing items"
  on packing_items for all
  using (exists (
    select 1 from trip_members 
    where trip_members.trip_id = packing_items.trip_id 
    and trip_members.user_id = auth.uid()
  ));

-- REALTIME SETUP
alter publication supabase_realtime add table itinerary_items;
alter publication supabase_realtime add table expenses;
alter publication supabase_realtime add table packing_items;
