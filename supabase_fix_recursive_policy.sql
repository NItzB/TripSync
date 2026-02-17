-- FIX RLS INFINITE RECURSION
-- Run this in Supabase SQL Editor to fix the "infinite recursion" error.

-- 1. Redefine the helper function with SECURITY DEFINER and explicit search_path.
-- 'SECURITY DEFINER' allows this function to bypass RLS when reading the table.
CREATE OR REPLACE FUNCTION is_trip_member(_trip_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM trip_members
    WHERE trip_id = _trip_id
    AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 2. Drop the recursive policy
DROP POLICY IF EXISTS "Members can view other members" ON trip_members;

-- 3. Re-create the policy using the secure function
CREATE POLICY "Members can view other members"
  ON trip_members FOR SELECT
  USING ( is_trip_member(trip_id) );

-- 4. Ensure other policies don't conflict
DROP POLICY IF EXISTS "Users can join trips" ON trip_members;
CREATE POLICY "Users can join trips"
  ON trip_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);
