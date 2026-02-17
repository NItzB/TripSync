-- ☢️ NUCLEAR OPTION: REMOVE ALL SECURITY FOR DEV MODE ☢️
-- Run this if you are still seeing "infinite recursion" or permission errors.
-- This effectively makes your database public and open (read/write) to everyone.

-- 1. Disable RLS on all tables (Again, to be sure)
ALTER TABLE trips DISABLE ROW LEVEL SECURITY;
ALTER TABLE trip_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE itinerary_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE expenses DISABLE ROW LEVEL SECURITY;
ALTER TABLE packing_items DISABLE ROW LEVEL SECURITY;

-- 2. Drop legacy policies ensuring they don't trigger
DROP POLICY IF EXISTS "Trips are visible to members" ON trips;
DROP POLICY IF EXISTS "Users can create trips" ON trips;
DROP POLICY IF EXISTS "Members can view other members" ON trip_members;
DROP POLICY IF EXISTS "Users can join trips" ON trip_members;
DROP POLICY IF EXISTS "Itinerary visible to members" ON itinerary_items;
DROP POLICY IF EXISTS "Members can add itinerary items" ON itinerary_items;
DROP POLICY IF EXISTS "Members can update itinerary items" ON itinerary_items;
DROP POLICY IF EXISTS "Expenses visible to members" ON expenses;
DROP POLICY IF EXISTS "Members can add expenses" ON expenses;
DROP POLICY IF EXISTS "Packing list visible to members" ON packing_items;
DROP POLICY IF EXISTS "Members can manage packing items" ON packing_items;

-- 3. Explicitly Grant Permissions to anonymous users (for Dev Mode)
GRANT ALL ON TABLE trips TO anon, authenticated, service_role;
GRANT ALL ON TABLE trip_members TO anon, authenticated, service_role;
GRANT ALL ON TABLE itinerary_items TO anon, authenticated, service_role;
GRANT ALL ON TABLE expenses TO anon, authenticated, service_role;
GRANT ALL ON TABLE packing_items TO anon, authenticated, service_role;
