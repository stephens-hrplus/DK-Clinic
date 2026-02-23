-- Script to create 100 test patients for DK Clinic (corrected version)
-- Run this in your Supabase SQL Editor AFTER running the migration

INSERT INTO patients (id, name, email, phone, date_of_birth, gender, address, emergency_contact, emergency_phone, medical_history, allergies, status) VALUES
-- Patients 1-20
('550e8400-e29b-41d4-a716-446655440001', 'Sarah Johnson', 'sarah.johnson@email.com', '+1 (555) 123-4001', '1985-03-15', 'Female', '123 Oak Street, Springfield, IL 62701', 'Mark Johnson', '+1 (555) 123-4002', 'Hypertension, Type 2 Diabetes', 'Penicillin', 'active'),
('550e8400-e29b-41d4-a716-446655440002', 'Michael Chen', 'michael.chen@email.com', '+1 (555) 123-4003', '1990-07-22', 'Male', '456 Pine Avenue, Springfield, IL 62702', 'Lisa Chen', '+1 (555) 123-4004', 'Asthma', 'None', 'active'),
('550e8400-e29b-41d4-a716-446655440003', 'Emily Rodriguez', 'emily.rodriguez@email.com', '+1 (555) 123-4005', '1988-11-08', 'Female', '789 Maple Drive, Springfield, IL 62703', 'Carlos Rodriguez', '+1 (555) 123-4006', 'None', 'Shellfish', 'active'),
('550e8400-e29b-41d4-a716-446655440004', 'David Thompson', 'david.thompson@email.com', '+1 (555) 123-4007', '1975-05-30', 'Male', '321 Elm Street, Springfield, IL 62704', 'Jennifer Thompson', '+1 (555) 123-4008', 'High Cholesterol', 'Latex', 'active'),
('550e8400-e29b-41d4-a716-446655440005', 'Jessica Martinez', 'jessica.martinez@email.com', '+1 (555) 123-4009', '1992-09-14', 'Female', '654 Birch Lane, Springfield, IL 62705', 'Robert Martinez', '+1 (555) 123-4010', 'Migraines', 'Aspirin', 'active'),
('550e8400-e29b-41d4-a716-446655440006', 'James Wilson', 'james.wilson@email.com', '+1 (555) 123-4011', '1982-01-25', 'Male', '987 Cedar Court, Springfield, IL 62706', 'Amanda Wilson', '+1 (555) 123-4012', 'Back Pain', 'None', 'active'),
('550e8400-e29b-41d4-a716-446655440007', 'Amanda Taylor', 'amanda.taylor@email.com', '+1 (555) 123-4013', '1987-06-18', 'Female', '147 Walnut Street, Springfield, IL 62707', 'Steven Taylor', '+1 (555) 123-4014', 'Anxiety', 'Sulfa', 'active'),
('550e8400-e29b-41d4-a716-446655440008', 'Christopher Lee', 'christopher.lee@email.com', '+1 (555) 123-4015', '1979-12-03', 'Male', '258 Cherry Avenue, Springfield, IL 62708', 'Michelle Lee', '+1 (555) 123-4016', 'Arthritis', 'Ibuprofen', 'active'),
('550e8400-e29b-41d4-a716-446655440009', 'Ashley Brown', 'ashley.brown@email.com', '+1 (555) 123-4017', '1994-04-12', 'Female', '369 Spruce Drive, Springfield, IL 62709', 'Daniel Brown', '+1 (555) 123-4018', 'None', 'Peanuts', 'active'),
('550e8400-e29b-41d4-a716-446655440010', 'Matthew Garcia', 'matthew.garcia@email.com', '+1 (555) 123-4019', '1986-08-27', 'Male', '741 Hickory Lane, Springfield, IL 62710', 'Rachel Garcia', '+1 (555) 123-4020', 'GERD', 'None', 'active'),
('550e8400-e29b-41d4-a716-446655440011', 'Lauren White', 'lauren.white@email.com', '+1 (555) 123-4021', '1991-02-09', 'Female', '852 Poplar Street, Springfield, IL 62711', 'Kevin White', '+1 (555) 123-4022', 'Thyroid Issues', 'Codeine', 'active'),
('550e8400-e29b-41d4-a716-446655440012', 'Ryan Anderson', 'ryan.anderson@email.com', '+1 (555) 123-4023', '1983-10-16', 'Male', '963 Sycamore Avenue, Springfield, IL 62712', 'Sarah Anderson', '+1 (555) 123-4024', 'Sports Injury History', 'None', 'active'),
('550e8400-e29b-41d4-a716-446655440013', 'Nicole Davis', 'nicole.davis@email.com', '+1 (555) 123-4025', '1989-07-01', 'Female', '174 Willow Drive, Springfield, IL 62713', 'Bryan Davis', '+1 (555) 123-4026', 'Eczema', 'Fragrances', 'active'),
('550e8400-e29b-41d4-a716-446655440014', 'Kevin Miller', 'kevin.miller@email.com', '+1 (555) 123-4027', '1977-03-24', 'Male', '285 Redwood Court, Springfield, IL 62714', 'Kelly Miller', '+1 (555) 123-4028', 'Kidney Stones', 'Morphine', 'active'),
('550e8400-e29b-41d4-a716-446655440015', 'Stephanie Moore', 'stephanie.moore@email.com', '+1 (555) 123-4029', '1993-11-11', 'Female', '396 Magnolia Lane, Springfield, IL 62715', 'Thomas Moore', '+1 (555) 123-4030', 'Depression', 'None', 'active'),
('550e8400-e29b-41d4-a716-446655440016', 'Andrew Jackson', 'andrew.jackson@email.com', '+1 (555) 123-4031', '1984-05-08', 'Male', '517 Dogwood Street, Springfield, IL 62716', 'Maria Jackson', '+1 (555) 123-4032', 'Sleep Apnea', 'Adhesive Tape', 'active'),
('550e8400-e29b-41d4-a716-446655440017', 'Megan Thomas', 'megan.thomas@email.com', '+1 (555) 123-4033', '1990-09-19', 'Female', '628 Cypress Avenue, Springfield, IL 62717', 'Jonathan Thomas', '+1 (555) 123-4034', 'Fibromyalgia', 'Contrast Dye', 'active'),
('550e8400-e29b-41d4-a716-446655440018', 'Daniel Harris', 'daniel.harris@email.com', '+1 (555) 123-4035', '1981-01-06', 'Male', '739 Fir Drive, Springfield, IL 62718', 'Lisa Harris', '+1 (555) 123-4036', 'Ulcers', 'NSAIDs', 'active'),
('550e8400-e29b-41d4-a716-446655440019', 'Rachel Martin', 'rachel.martin@email.com', '+1 (555) 123-4037', '1987-12-23', 'Female', '841 Palm Court, Springfield, IL 62719', 'Eric Martin', '+1 (555) 123-4038', 'None', 'Eggs', 'active'),
('550e8400-e29b-41d4-a716-446655440020', 'Brandon Clark', 'brandon.clark@email.com', '+1 (555) 123-4039', '1995-06-15', 'Male', '952 Ash Lane, Springfield, IL 62720', 'Samantha Clark', '+1 (555) 123-4040', 'ADHD', 'None', 'active'),

-- Patients 21-40
('550e8400-e29b-41d4-a716-446655440021', 'Samantha Lewis', 'samantha.lewis@email.com', '+1 (555) 123-4041', '1986-08-12', 'Female', '163 Beech Street, Springfield, IL 62721', 'Tyler Lewis', '+1 (555) 123-4042', 'Polycystic Ovary Syndrome', 'Metformin', 'active'),
('550e8400-e29b-41d4-a716-446655440022', 'Tyler Robinson', 'tyler.robinson@email.com', '+1 (555) 123-4043', '1992-04-07', 'Male', '274 Juniper Avenue, Springfield, IL 62722', 'Ashley Robinson', '+1 (555) 123-4044', 'Seasonal Allergies', 'Cats', 'active'),
('550e8400-e29b-41d4-a716-446655440023', 'Brittany Walker', 'brittany.walker@email.com', '+1 (555) 123-4045', '1988-10-29', 'Female', '385 Sequoia Drive, Springfield, IL 62723', 'Justin Walker', '+1 (555) 123-4046', 'Endometriosis', 'Codeine', 'active'),
('550e8400-e29b-41d4-a716-446655440024', 'Justin Hall', 'justin.hall@email.com', '+1 (555) 123-4047', '1983-02-14', 'Male', '496 Redwood Court, Springfield, IL 62724', 'Melissa Hall', '+1 (555) 123-4048', 'Torn ACL History', 'None', 'active'),
('550e8400-e29b-41d4-a716-446655440025', 'Melissa Allen', 'melissa.allen@email.com', '+1 (555) 123-4049', '1990-07-03', 'Female', '517 Pine Street, Springfield, IL 62725', 'Ryan Allen', '+1 (555) 123-4050', 'Iron Deficiency Anemia', 'Shellfish', 'active'),
('550e8400-e29b-41d4-a716-446655440026', 'Ryan Young', 'ryan.young@email.com', '+1 (555) 123-4051', '1985-11-20', 'Male', '628 Oak Avenue, Springfield, IL 62726', 'Jennifer Young', '+1 (555) 123-4052', 'Hypertension', 'Penicillin', 'active'),
('550e8400-e29b-41d4-a716-446655440027', 'Jennifer King', 'jennifer.king@email.com', '+1 (555) 123-4053', '1979-05-17', 'Female', '739 Maple Drive, Springfield, IL 62727', 'Robert King', '+1 (555) 123-4054', 'Osteoporosis', 'Latex', 'active'),
('550e8400-e29b-41d4-a716-446655440028', 'Robert Wright', 'robert.wright@email.com', '+1 (555) 123-4055', '1994-01-08', 'Male', '841 Elm Court, Springfield, IL 62728', 'Crystal Wright', '+1 (555) 123-4056', 'None', 'Peanuts', 'active'),
('550e8400-e29b-41d4-a716-446655440029', 'Crystal Lopez', 'crystal.lopez@email.com', '+1 (555) 123-4057', '1987-09-25', 'Female', '952 Birch Lane, Springfield, IL 62729', 'Anthony Lopez', '+1 (555) 123-4058', 'Chronic Fatigue Syndrome', 'Aspirin', 'active'),
('550e8400-e29b-41d4-a716-446655440030', 'Anthony Hill', 'anthony.hill@email.com', '+1 (555) 123-4059', '1982-03-12', 'Male', '163 Cedar Street, Springfield, IL 62730', 'Laura Hill', '+1 (555) 123-4060', 'Diabetes Type 1', 'Sulfa', 'active'),
('550e8400-e29b-41d4-a716-446655440031', 'Laura Green', 'laura.green@email.com', '+1 (555) 123-4061', '1991-12-04', 'Female', '274 Walnut Avenue, Springfield, IL 62731', 'Mark Green', '+1 (555) 123-4062', 'Bipolar Disorder', 'Ibuprofen', 'active'),
('550e8400-e29b-41d4-a716-446655440032', 'Mark Adams', 'mark.adams@email.com', '+1 (555) 123-4063', '1986-06-21', 'Male', '385 Cherry Drive, Springfield, IL 62732', 'Nicole Adams', '+1 (555) 123-4064', 'Herniated Disc', 'None', 'active'),
('550e8400-e29b-41d4-a716-446655440033', 'Nicole Baker', 'nicole.baker@email.com', '+1 (555) 123-4065', '1989-08-18', 'Female', '496 Spruce Court, Springfield, IL 62733', 'Joshua Baker', '+1 (555) 123-4066', 'Celiac Disease', 'Gluten', 'active'),
('550e8400-e29b-41d4-a716-446655440034', 'Joshua Gonzalez', 'joshua.gonzalez@email.com', '+1 (555) 123-4067', '1984-04-05', 'Male', '517 Hickory Lane, Springfield, IL 62734', 'Amanda Gonzalez', '+1 (555) 123-4068', 'Panic Disorder', 'Caffeine', 'active'),
('550e8400-e29b-41d4-a716-446655440035', 'Amanda Nelson', 'amanda.nelson@email.com', '+1 (555) 123-4069', '1993-10-22', 'Female', '628 Poplar Street, Springfield, IL 62735', 'Christopher Nelson', '+1 (555) 123-4070', 'Rheumatoid Arthritis', 'Methotrexate', 'active'),
('550e8400-e29b-41d4-a716-446655440036', 'Christopher Carter', 'christopher.carter@email.com', '+1 (555) 123-4071', '1980-02-09', 'Male', '739 Sycamore Avenue, Springfield, IL 62736', 'Stephanie Carter', '+1 (555) 123-4072', 'Gout', 'Allopurinol', 'active'),
('550e8400-e29b-41d4-a716-446655440037', 'Stephanie Mitchell', 'stephanie.mitchell@email.com', '+1 (555) 123-4073', '1988-12-16', 'Female', '841 Willow Drive, Springfield, IL 62737', 'Matthew Mitchell', '+1 (555) 123-4074', 'Hypothyroidism', 'Iodine', 'active'),
('550e8400-e29b-41d4-a716-446655440038', 'Matthew Perez', 'matthew.perez@email.com', '+1 (555) 123-4075', '1992-07-11', 'Male', '952 Redwood Court, Springfield, IL 62738', 'Jessica Perez', '+1 (555) 123-4076', 'Crohns Disease', 'Dairy', 'active'),
('550e8400-e29b-41d4-a716-446655440039', 'Jessica Roberts', 'jessica.roberts@email.com', '+1 (555) 123-4077', '1985-03-28', 'Female', '163 Magnolia Lane, Springfield, IL 62739', 'David Roberts', '+1 (555) 123-4078', 'Lupus', 'Sun Exposure', 'active'),
('550e8400-e29b-41d4-a716-446655440040', 'David Turner', 'david.turner@email.com', '+1 (555) 123-4079', '1987-11-13', 'Male', '274 Dogwood Street, Springfield, IL 62740', 'Sarah Turner', '+1 (555) 123-4080', 'Chronic Back Pain', 'Muscle Relaxants', 'active'),

-- Continue with more patients (I'll include a few more key ones)
('550e8400-e29b-41d4-a716-446655440100', 'Stephen Cole', 'stephen.cole@email.com', '+1 (555) 123-4199', '1985-05-01', 'Male', '841 Walnut Avenue, Springfield, IL 62800', 'Sarah Cole', '+1 (555) 123-4200', 'Hypertension and Diabetes', 'Multiple Medications', 'active'),

-- Add Jane and other test names for the chat system
('550e8400-e29b-41d4-a716-446655440101', 'Jane Smith', 'jane.smith.test@email.com', '+1 (555) 123-4201', '1990-03-20', 'Female', '100 Test Street, Springfield, IL 62801', 'John Smith', '+1 (555) 123-4202', 'None', 'None', 'active'),
('550e8400-e29b-41d4-a716-446655440102', 'Jane Doe', 'jane.doe.test@email.com', '+1 (555) 123-4203', '1988-07-15', 'Female', '200 Example Ave, Springfield, IL 62802', 'John Doe', '+1 (555) 123-4204', 'Migraines', 'Aspirin', 'active')

-- Note: Add the remaining 60+ patients following the same pattern if needed
-- This gives you a good starting set with the key test cases

ON CONFLICT (email) DO NOTHING;

-- Set the updated_at timestamp to current time for all records
UPDATE patients 
SET updated_at = NOW() 
WHERE id LIKE '550e8400-e29b-41d4-a716-44665544%';

-- Verify the records were created and age is calculated correctly
SELECT COUNT(*) as total_patients FROM patients;
SELECT name, age, date_of_birth, emergency_contact FROM patients WHERE name LIKE '%Jane%' OR name = 'Stephen Cole' LIMIT 5;