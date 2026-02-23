-- Migration: Add availability column to doctors table
-- Run this SQL in your Supabase SQL Editor to add the availability field

-- Add availability column if it doesn't exist
DO $$ 
BEGIN 
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'doctors' AND column_name = 'availability'
    ) THEN
        ALTER TABLE doctors ADD COLUMN availability TEXT[] DEFAULT ARRAY[]::TEXT[];
    END IF;
END $$;

-- Update existing doctors with sample availability data (optional)
UPDATE doctors SET availability = ARRAY['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] 
WHERE availability IS NULL OR availability = ARRAY[]::TEXT[];