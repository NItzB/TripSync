-- Add description and image_url columns to itinerary_items
ALTER TABLE itinerary_items 
ADD COLUMN IF NOT EXISTS description TEXT,
ADD COLUMN IF NOT EXISTS image_url TEXT;
