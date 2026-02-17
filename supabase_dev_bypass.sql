-- ⚠️ DEV MODE: DISABLE SECURITY & CONSTRAINTS ⚠️
-- Run this in your Supabase SQL Editor to bypass login and RLS.

-- 1. Disable Row Level Security (RLS) on all tables
ALTER TABLE trips DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE expenses DISABLE ROW LEVEL SECURITY;
ALTER TABLE packing_items DISABLE ROW LEVEL SECURITY;

-- 2. Drop Foreign Key constraints to auth.users
-- This allows us to use any random UUID as a user ID without it existing in Supabase Auth.

ALTER TABLE trips DROP CONSTRAINT IF EXISTS trips_created_by_fkey;
ALTER TABLE trip_members DROP CONSTRAINT IF EXISTS trip_members_user_id_fkey;
ALTER TABLE itinerary_items DROP CONSTRAINT IF EXISTS itinerary_items_created_by_fkey;
ALTER TABLE expenses DROP CONSTRAINT IF EXISTS expenses_payer_id_fkey;
ALTER TABLE packing_items DROP CONSTRAINT IF EXISTS packing_items_added_by_fkey;

-- 3. (Optional) Insert a Dev Trip if none exists
-- INSERT INTO trips (id, name, start_date) 
-- VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'Dev Mode Trip', NOW())
-- ON CONFLICT DO NOTHING;
