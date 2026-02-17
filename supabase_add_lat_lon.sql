-- Add latitude and longitude columns to itinerary_items
ALTER TABLE itinerary_items 
ADD COLUMN IF NOT EXISTS lat FLOAT,
ADD COLUMN IF NOT EXISTS lon FLOAT;

-- (Optional) Add a check constraint to ensure valid coordinates if desired
-- ALTER TABLE itinerary_items ADD CONSTRAINT check_lat CHECK (lat BETWEEN -90 AND 90);
-- ALTER TABLE itinerary_items ADD CONSTRAINT check_lon CHECK (lon BETWEEN -180 AND 180);
