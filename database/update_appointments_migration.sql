-- Migration: Update appointments table structure
-- Run this SQL in your Supabase SQL Editor to add missing columns

-- Add missing columns to appointments table if they don't exist
DO $$ 
BEGIN 
    -- Add type column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointments' AND column_name = 'type'
    ) THEN
        ALTER TABLE appointments ADD COLUMN type TEXT DEFAULT 'Consultation';
    END IF;
    
    -- Add reason column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointments' AND column_name = 'reason'
    ) THEN
        ALTER TABLE appointments ADD COLUMN reason TEXT;
    END IF;
    
    -- Add priority column
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'appointments' AND column_name = 'priority'
    ) THEN
        ALTER TABLE appointments ADD COLUMN priority TEXT DEFAULT 'Medium' 
        CHECK (priority IN ('Low', 'Medium', 'High'));
    END IF;
END $$;

-- Update status check constraint to include new values
ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check;
ALTER TABLE appointments ADD CONSTRAINT appointments_status_check 
CHECK (status IN ('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'));

-- Update existing appointments with sample data (optional)
UPDATE appointments SET 
    type = 'Consultation',
    reason = 'Regular checkup',
    priority = 'Medium'
WHERE type IS NULL OR reason IS NULL OR priority IS NULL;