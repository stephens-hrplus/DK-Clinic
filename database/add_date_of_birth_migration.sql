-- Migration to add date_of_birth column to patients table
-- Run this in your Supabase SQL Editor

-- Add date_of_birth column
ALTER TABLE patients 
ADD COLUMN IF NOT EXISTS date_of_birth DATE;

-- Add emergency contact fields that were mentioned in the test script
ALTER TABLE patients 
ADD COLUMN IF NOT EXISTS emergency_contact TEXT,
ADD COLUMN IF NOT EXISTS emergency_phone TEXT,
ADD COLUMN IF NOT EXISTS medical_history TEXT,
ADD COLUMN IF NOT EXISTS allergies TEXT;

-- Update existing records to calculate date_of_birth from age (approximate)
-- This uses current date minus age years as an approximation
UPDATE patients 
SET date_of_birth = CURRENT_DATE - INTERVAL '1 year' * age
WHERE date_of_birth IS NULL;

-- Make date_of_birth NOT NULL after updating existing records
ALTER TABLE patients 
ALTER COLUMN date_of_birth SET NOT NULL;

-- Add check constraint to ensure date_of_birth is reasonable
ALTER TABLE patients 
ADD CONSTRAINT check_date_of_birth 
CHECK (date_of_birth >= '1900-01-01' AND date_of_birth <= CURRENT_DATE);

-- Create a function to automatically calculate age from date_of_birth
CREATE OR REPLACE FUNCTION calculate_age_from_dob()
RETURNS TRIGGER AS $$
BEGIN
  NEW.age = EXTRACT(YEAR FROM AGE(CURRENT_DATE, NEW.date_of_birth));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update age when date_of_birth changes
DROP TRIGGER IF EXISTS update_age_from_dob ON patients;
CREATE TRIGGER update_age_from_dob
  BEFORE INSERT OR UPDATE OF date_of_birth ON patients
  FOR EACH ROW
  EXECUTE FUNCTION calculate_age_from_dob();

-- Verify the changes
SELECT name, age, date_of_birth, emergency_contact FROM patients LIMIT 5;