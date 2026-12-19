-- ==============================================================================
-- InfraVision AI - PostgreSQL / Supabase Database Schema Migration
-- Migration: 004_seed_data.sql
-- Description: Realistic development seed data for all 55 MP districts, contractors,
--              officer profiles, sample projects, milestones, risks, and early warning alerts.
--              Uses strictly validated RFC 4122 v5 UUIDs and idempotent ON CONFLICT clauses.
-- ==============================================================================

-- ------------------------------------------------------------------------------
-- 1. SEED: Verified Master Data for All 55 Districts of Madhya Pradesh
-- ------------------------------------------------------------------------------
INSERT INTO districts (id, name, state, division, district_code, latitude, longitude) VALUES
('f1ed5739-c730-5447-bd32-81afdf0ca483', 'Bhopal', 'Madhya Pradesh', 'Bhopal', 'MP-BPL', 23.259900, 77.412600),
('6b23d788-4f91-5855-ac98-4ef78958ba11', 'Raisen', 'Madhya Pradesh', 'Bhopal', 'MP-RSN', 23.331500, 77.781900),
('aab40f13-cba5-50c1-b277-ad4f08e806c5', 'Rajgarh', 'Madhya Pradesh', 'Bhopal', 'MP-RGH', 24.008400, 76.727500),
('1569f399-6816-57a1-a5af-81f0095b879f', 'Sehore', 'Madhya Pradesh', 'Bhopal', 'MP-SEH', 23.203100, 77.084400),
('d438ef5d-65a6-5963-83bc-68d6838aa839', 'Vidisha', 'Madhya Pradesh', 'Bhopal', 'MP-VID', 23.525100, 77.808100),
('969840f1-6997-5b60-b72f-fee07ff5780c', 'Alirajpur', 'Madhya Pradesh', 'Indore', 'MP-ALR', 22.303900, 74.354700),
('44f6083d-1663-5519-8ae9-eb63457bfb6e', 'Barwani', 'Madhya Pradesh', 'Indore', 'MP-BRW', 22.036600, 74.903400),
('951b7034-573e-5a7b-8732-93083314cf46', 'Burhanpur', 'Madhya Pradesh', 'Indore', 'MP-BUR', 21.312900, 76.228900),
('86d67a50-e269-5e1a-b81a-da7f31f7e5ea', 'Dhar', 'Madhya Pradesh', 'Indore', 'MP-DHR', 22.597800, 75.297400),
('77639478-0dab-5a14-a0e4-6c81c030fa74', 'Indore', 'Madhya Pradesh', 'Indore', 'MP-IND', 22.719600, 75.857700),
('0e2da0e4-b90f-598d-9085-b44cb53fd965', 'Jhabua', 'Madhya Pradesh', 'Indore', 'MP-JHB', 22.768600, 74.593900),
('e21a8a8f-3626-5322-8793-4c8b2a05866f', 'Khandwa', 'Madhya Pradesh', 'Indore', 'MP-KHD', 21.831400, 76.349800),
('90b72201-ace7-550d-ae2f-9dfff1760768', 'Khargone', 'Madhya Pradesh', 'Indore', 'MP-KHG', 21.823400, 75.618600),
('9652f1dd-c382-5ef1-92a5-f1b3327aec47', 'Ashoknagar', 'Madhya Pradesh', 'Gwalior', 'MP-ASH', 24.577200, 77.728900),
('137a2ca3-3e72-587f-a878-fbb1fe8881d9', 'Datia', 'Madhya Pradesh', 'Gwalior', 'MP-DTA', 25.665300, 78.460800),
('79758cc5-160e-5227-9204-eabe58bfbfc3', 'Guna', 'Madhya Pradesh', 'Gwalior', 'MP-GUN', 24.646800, 77.311700),
('0d829a80-b317-5540-937d-9b614543036d', 'Gwalior', 'Madhya Pradesh', 'Gwalior', 'MP-GWL', 26.218300, 78.182800),
('07299d3e-db07-5ff4-935f-98763029c600', 'Shivpuri', 'Madhya Pradesh', 'Gwalior', 'MP-SHV', 25.432000, 77.653700),
('8e5ca4fc-ae56-5675-ba45-4cd9269600af', 'Bhind', 'Madhya Pradesh', 'Chambal', 'MP-BHD', 26.564400, 78.784500),
('871d7b23-45d9-5585-966a-25c4932df7a6', 'Morena', 'Madhya Pradesh', 'Chambal', 'MP-MOR', 26.494700, 77.994000),
('272b5966-fde4-58e7-b170-acef5222db88', 'Sheopur', 'Madhya Pradesh', 'Chambal', 'MP-SHP', 25.668500, 76.697400),
('c41703f6-2190-524b-a960-3c893893618d', 'Agar Malwa', 'Madhya Pradesh', 'Ujjain', 'MP-AGM', 23.714200, 76.015600),
('0933d82f-ecf9-5d52-bd55-e38abe2b733e', 'Dewas', 'Madhya Pradesh', 'Ujjain', 'MP-DEW', 22.967600, 76.053400),
('cfd1cf56-56e4-5c7b-909c-6bddbf9ef294', 'Mandsaur', 'Madhya Pradesh', 'Ujjain', 'MP-MND', 24.072200, 75.068200),
('8b9c2e4b-8b7b-5e97-9438-f81ef3ba84d7', 'Neemuch', 'Madhya Pradesh', 'Ujjain', 'MP-NMC', 24.468200, 74.869800),
('f3492432-2b43-56af-a68f-0682068558ea', 'Ratlam', 'Madhya Pradesh', 'Ujjain', 'MP-RTM', 23.331500, 75.036700),
('6be9d8f6-5f1e-5564-8585-9b9f2e23e055', 'Shajapur', 'Madhya Pradesh', 'Ujjain', 'MP-SHJ', 23.428300, 76.276600),
('3054916a-a8a1-5126-bd22-b59f221c5696', 'Ujjain', 'Madhya Pradesh', 'Ujjain', 'MP-UJN', 23.176500, 75.788500),
('eeaebb2a-308f-5d4a-8633-f4307abb2f64', 'Betul', 'Madhya Pradesh', 'Narmadapuram', 'MP-BTL', 21.902700, 77.902200),
('4678cf54-3c52-5fd7-bfe7-1b6dee7f0a18', 'Harda', 'Madhya Pradesh', 'Narmadapuram', 'MP-HRD', 22.339500, 77.094500),
('cc060ddc-e1f5-50bf-aaa7-5a0f0d02a200', 'Narmadapuram', 'Madhya Pradesh', 'Narmadapuram', 'MP-NDP', 22.751900, 77.728900),
('7abf9d82-62e5-5719-afc9-87d13e32d19d', 'Balaghat', 'Madhya Pradesh', 'Jabalpur', 'MP-BLG', 21.812900, 80.183800),
('78672f81-6b3b-58fa-ba3e-9584c225fe6c', 'Chhindwara', 'Madhya Pradesh', 'Jabalpur', 'MP-CHH', 22.057400, 78.938200),
('5cba8c77-5b2e-5af9-b8b9-099a863cfd7a', 'Dindori', 'Madhya Pradesh', 'Jabalpur', 'MP-DND', 22.954600, 81.080500),
('c14cc590-3097-51f8-a509-88742034290a', 'Jabalpur', 'Madhya Pradesh', 'Jabalpur', 'MP-JBL', 23.181500, 79.986400),
('e1782638-6eca-5a97-831d-79022e78cfae', 'Katni', 'Madhya Pradesh', 'Jabalpur', 'MP-KTN', 23.834300, 80.395700),
('fd38c7da-e8ac-54c8-8151-c6c3e372fc91', 'Mandla', 'Madhya Pradesh', 'Jabalpur', 'MP-MDL', 22.598200, 80.371200),
('a20ac659-18b5-5bcc-a3cf-f3b64bc709ad', 'Narsinghpur', 'Madhya Pradesh', 'Jabalpur', 'MP-NSP', 22.947200, 79.193200),
('48ca4f57-cf98-5eed-87cd-c6a6e605efe4', 'Pandhurna', 'Madhya Pradesh', 'Jabalpur', 'MP-PDH', 21.598600, 78.525500),
('33a63a09-fc3d-5518-a1b1-86287f0f5c4c', 'Seoni', 'Madhya Pradesh', 'Jabalpur', 'MP-SEO', 22.086900, 79.543500),
('739dbeed-8dc4-5435-95ba-e487797aad11', 'Mauganj', 'Madhya Pradesh', 'Rewa', 'MP-MGJ', 24.683300, 81.866700),
('1cbc3d34-22fa-5f25-bb38-dd4d5cf2a4bc', 'Maihar', 'Madhya Pradesh', 'Rewa', 'MP-MHR', 24.269100, 80.758300),
('61cb3878-99b7-5ddb-903c-7751c67fc085', 'Rewa', 'Madhya Pradesh', 'Rewa', 'MP-REW', 24.536200, 81.303700),
('bfa717a3-a0fd-534c-b3c6-6e0379d9820c', 'Satna', 'Madhya Pradesh', 'Rewa', 'MP-STN', 24.600500, 80.832200),
('27418f47-669d-5e36-a77c-9937da6246b0', 'Sidhi', 'Madhya Pradesh', 'Rewa', 'MP-SDH', 24.402600, 81.884100),
('6ec5cc72-28a3-56d6-93a7-acb601d8a23c', 'Singrauli', 'Madhya Pradesh', 'Rewa', 'MP-SNG', 24.199700, 82.664500),
('52ce05c7-b322-5b7e-a659-75374b07e097', 'Chhatarpur', 'Madhya Pradesh', 'Sagar', 'MP-CHT', 24.916400, 79.581600),
('8f09f1b8-7186-5692-8164-24ceeec478d2', 'Damoh', 'Madhya Pradesh', 'Sagar', 'MP-DMH', 23.832300, 79.441900),
('635f46cc-7711-501b-9fba-7ece7971449d', 'Niwari', 'Madhya Pradesh', 'Sagar', 'MP-NIW', 25.360900, 78.802800),
('6eadfaa3-d0ac-5ec9-8a2b-ed499f839020', 'Panna', 'Madhya Pradesh', 'Sagar', 'MP-PNN', 24.720500, 80.183400),
('fecb5b40-8851-5cf8-9fc4-4a872afb38e1', 'Sagar', 'Madhya Pradesh', 'Sagar', 'MP-SGR', 23.838800, 78.737800),
('9be5df4b-a9a0-5be9-bab8-959ee16cf987', 'Tikamgarh', 'Madhya Pradesh', 'Sagar', 'MP-TKM', 24.745400, 78.831500),
('1fc42853-bd95-5189-8685-f92d569c581d', 'Anuppur', 'Madhya Pradesh', 'Shahdol', 'MP-ANP', 23.102600, 81.691700),
('a04dee3b-8664-5210-890f-eeeb28644b25', 'Shahdol', 'Madhya Pradesh', 'Shahdol', 'MP-SHD', 23.285600, 81.354200),
('a4701041-6526-5c6a-8733-f90d060c1dfb', 'Umaria', 'Madhya Pradesh', 'Shahdol', 'MP-UMR', 23.524500, 80.834400)
ON CONFLICT (name) DO UPDATE SET
    id = EXCLUDED.id,
    division = EXCLUDED.division,
    district_code = EXCLUDED.district_code,
    latitude = EXCLUDED.latitude,
    longitude = EXCLUDED.longitude;

-- ------------------------------------------------------------------------------
-- 2. SEED: Registered Infrastructure Contractors
-- ------------------------------------------------------------------------------
INSERT INTO contractors (id, company_name, contact_person, email, phone, address, registration_number, rating, status) VALUES
('aafc34bc-d2ad-596f-a0f7-a4f6126bceac', 'MP Infrastructure Ltd.', 'Suresh N. Patel', 'contact@mpinfra.co.in', '+91 98260 11223', 'Plot 42, Industrial Area, Sanwer Road, Indore, MP', 'REG-MP-INFRA-2018-091', 4.80, 'Active'),
('b6a1e354-99cc-5e70-90be-81c42042f685', 'Srivastava Construction Corp.', 'Anil Srivastava', 'info@srivastavaconst.com', '+91 98270 33445', '12 Arera Hills, Near Vallabh Bhawan, Bhopal, MP', 'REG-MP-CONST-2015-044', 4.40, 'Active'),
('ecc07c39-868b-5d50-a641-4ddfb7194da4', 'Apex Smart Infra Pvt. Ltd.', 'Vikramaditya Roy', 'contact@apexinfra.org', '+91 94250 88990', 'MP Nagar Zone-II, Bhopal, MP', 'REG-MP-SMART-2020-112', 4.90, 'Active'),
('ee21774e-50be-5aa8-a09a-11a193793c98', 'Central Bharat Railways & Bridges Ltd.', 'Harishankar Meena', 'tenders@cbrb.gov.in', '+91 94065 44112', 'Civil Lines, Jabalpur, MP', 'REG-MP-RAIL-2012-008', 4.20, 'Active'),
('c8b4e1e7-1173-5434-a91e-dd57f2293796', 'Narmada Valley Engineering Works', 'Deepak Chouhan', 'projects@narmadaeng.in', '+91 97555 66778', 'Narmada Road, Narmadapuram, MP', 'REG-MP-HYDRO-2016-073', 4.60, 'Active')
ON CONFLICT (registration_number) DO UPDATE SET
    id = EXCLUDED.id,
    company_name = EXCLUDED.company_name,
    rating = EXCLUDED.rating,
    status = EXCLUDED.status;

-- ------------------------------------------------------------------------------
-- 3. SEED: Officer Profiles
-- ------------------------------------------------------------------------------
INSERT INTO profiles (id, full_name, email, role, department, designation, phone, is_active, password_hash) VALUES
('afae61f2-a04a-5567-9940-2e20a4befe3b', 'Rahul Saxena', 'rahul.saxena@mp.gov.in', 'Project Director', 'Madhya Pradesh Road Development Corporation', 'Project Director & Chief Engineer', '+91 98765 43210', true, '$2a$12$7kP2L3k.7eM2U.G5N3L2eu7mK7Z5C1V2P9L0e4R2M8K1P0E2R4M6K'),
('8bd9fe60-9434-5ed0-936e-edc19e0075b1', 'Admin Secretariat', 'admin@infravision.mp.gov.in', 'Super Admin', 'Ministry of Public Works & Infrastructure Development', 'Principal Secretary & State Controller', '+91 98111 22233', true, '$2a$12$7kP2L3k.7eM2U.G5N3L2eu7mK7Z5C1V2P9L0e4R2M8K1P0E2R4M6K')
ON CONFLICT (email) DO UPDATE SET
    id = EXCLUDED.id,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role,
    designation = EXCLUDED.designation;

-- ------------------------------------------------------------------------------
-- 4. SEED: Core Infrastructure Projects (Linked with verified MP District IDs)
-- ------------------------------------------------------------------------------
INSERT INTO projects (
    id, project_code, name, description, category, sector, department,
    district_id, location_name, latitude, longitude,
    estimated_cost, approved_budget, spent_amount, progress,
    status, priority, start_date, expected_completion_date,
    contractor_id, project_director, project_manager,
    risk_level, risk_score, predicted_delay_days, predicted_final_cost
) VALUES
-- Project 1: Indore-Bhopal Highway
(
    '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'PRJ-2024-001',
    'Indore–Bhopal Highway Expansion',
    'Six-lane expansion of the Indore–Bhopal National Highway covering 112 km with modern road infrastructure, service roads, and flyovers at key intersections.',
    'Highway', 'Transportation', 'MP Road Development Corporation (MPRDC)',
    '77639478-0dab-5a14-a0e4-6c81c030fa74',
    'Indore, Madhya Pradesh', 22.719600, 75.857700,
    1240.00, 1240.00, 892.00, 68.00,
    'At Risk', 'High', '2023-04-01', '2025-03-31',
    'aafc34bc-d2ad-596f-a0f7-a4f6126bceac', 'Rahul Saxena', 'Rajesh Kumar Sharma',
    'High', 72, 25, 1348.00
),
-- Project 2: Narmada River Bridge
(
    '95649fe2-b70d-5bf9-a9b1-fb95ea92d76e', 'PRJ-2024-002',
    'Narmada River Bridge Development',
    'Construction of a 2.4 km cable-stayed bridge over the Narmada River with six lanes and dedicated pedestrian pathways, connecting key corridors.',
    'Bridge', 'Transportation', 'Public Works Department (PWD MP)',
    'cc060ddc-e1f5-50bf-aaa7-5a0f0d02a200',
    'Narmadapuram (Hoshangabad), Madhya Pradesh', 22.751900, 77.728900,
    680.00, 680.00, 412.00, 54.00,
    'At Risk', 'High', '2023-07-01', '2025-06-30',
    'b6a1e354-99cc-5e70-90be-81c42042f685', 'Rahul Saxena', 'Priya Desai',
    'Medium', 58, 12, 764.00
),
-- Project 3: Bhopal Smart Road
(
    '75def93f-05cf-5bae-8552-a2fed4744a90', 'PRJ-2024-003',
    'Bhopal Smart Road Project',
    'Integrated urban corridor featuring automated traffic management, multi-utility underground ducting, solar-powered LED streetlights, and cycle tracks.',
    'Smart Road', 'Urban Infrastructure', 'Urban Administration & Development (UADD)',
    'f1ed5739-c730-5447-bd32-81afdf0ca483',
    'Bhopal Central, Madhya Pradesh', 23.259900, 77.412600,
    345.00, 345.00, 195.00, 48.00,
    'On Track', 'Medium', '2024-01-01', '2025-12-31',
    'ecc07c39-868b-5d50-a641-4ddfb7194da4', 'Dr. Alok Verma', 'Amitabh Singhania',
    'Low', 28, 0, 345.00
),
-- Project 4: Ujjain Junction Railway Electrification
(
    '0ffbfbbf-acbc-5f83-8e4b-3c6dc959f867', 'PRJ-2024-004',
    'Ujjain Junction Railway Electrification',
    '25 kV AC overhead electrification and modern digital interlocking signaling across 84 route-km for heavy passenger and freight traffic.',
    'Railway', 'Rail Transportation', 'Railway Infrastructure Division MP',
    '3054916a-a8a1-5126-bd22-b59f221c5696',
    'Ujjain, Madhya Pradesh', 23.176500, 75.788500,
    520.00, 520.00, 398.00, 76.00,
    'On Track', 'Medium', '2023-02-01', '2025-01-31',
    'ee21774e-50be-5aa8-a09a-11a193793c98', 'Rahul Saxena', 'Devendra Singh',
    'Low', 35, 5, 532.00
),
-- Project 5: Gwalior Multi-Speciality Civil Hospital
(
    '7eeb3b0f-9f6b-5483-a2bf-3e61ce2c2ab5', 'PRJ-2024-005',
    'Gwalior Multi-Speciality Civil Hospital Complex',
    'State-of-the-art 650-bed civil hospital campus with trauma centre, ICU blocks, modular operating theatres, and solar energy integration.',
    'Healthcare Infrastructure', 'Public Health', 'Health & Family Welfare Department',
    '0d829a80-b317-5540-937d-9b614543036d',
    'Gwalior, Madhya Pradesh', 26.218300, 78.182800,
    420.00, 420.00, 245.00, 58.00,
    'On Track', 'High', '2023-09-01', '2025-08-31',
    'b6a1e354-99cc-5e70-90be-81c42042f685', 'Dr. Alok Verma', 'Sunita Roy',
    'Low', 32, 0, 420.00
),
-- Project 6: Jabalpur Ring Road Flyover
(
    '5ca3b226-7ca5-5501-a1bf-ad7a82368c32', 'PRJ-2024-006',
    'Jabalpur Ring Road Flyover Network',
    'Elevated 4.8 km bypass corridor easing inter-district transit congestion between Jabalpur, Katni, and Mandla industrial zones.',
    'Flyover', 'Transportation', 'MP Road Development Corporation (MPRDC)',
    'c14cc590-3097-51f8-a509-88742034290a',
    'Jabalpur, Madhya Pradesh', 23.181500, 79.986400,
    290.00, 290.00, 95.00, 32.00,
    'Delayed', 'Critical', '2024-02-15', '2026-03-31',
    'ee21774e-50be-5aa8-a09a-11a193793c98', 'Rahul Saxena', 'Manoj Pathak',
    'Critical', 84, 45, 342.00
)
ON CONFLICT (project_code) DO UPDATE SET
    id = EXCLUDED.id,
    name = EXCLUDED.name,
    progress = EXCLUDED.progress,
    status = EXCLUDED.status,
    risk_score = EXCLUDED.risk_score;

-- ------------------------------------------------------------------------------
-- 5. SEED: Delivery Milestones
-- ------------------------------------------------------------------------------
INSERT INTO milestones (id, project_id, title, description, sequence_number, due_date, completed_date, status, progress) VALUES
-- Milestones for Project 1 (Indore Highway)
('24d1db03-c193-5d57-b7f5-d375aed9b62a', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Land Acquisition & Clearance', 'Environmental and administrative land handovers', 1, '2023-06-30', '2023-07-15', 'completed', 100.00),
('4eac18fb-120f-5368-adc0-1be6bec548fc', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Foundation Work Complete', 'Sub-grade soil stabilization and drainage culverts', 2, '2023-12-31', '2024-01-20', 'completed', 100.00),
('28d35906-e61f-54b4-b856-d243e9eaeedc', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Section 1-3 Bituminous Road Laying', 'Pavement of initial 48 km stretch', 3, '2024-06-30', '2024-08-05', 'completed', 100.00),
('1361d22c-cb04-5b43-86ba-e8dbb0bbcffa', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Section 4-7 Road Laying & Interchanges', 'Ongoing carriageway surfacing', 4, '2024-12-31', NULL, 'in-progress', 65.00),
('4d9a3bc6-bdf9-5aae-b509-cb637e6f0f02', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Dewas Naka Flyover Integration', 'Pre-stressed girder erection over highway', 5, '2025-01-31', NULL, 'delayed', 40.00),
('44bda2c8-a366-5392-a72c-14874918f64f', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Final Safety Audit & Commissioning', 'IRC safety certification and toll plaza testing', 6, '2025-03-15', NULL, 'pending', 0.00),

-- Milestones for Project 2 (Narmada River Bridge)
('35da4e58-f6a1-5d45-8aa1-e7e47c5ec271', '95649fe2-b70d-5bf9-a9b1-fb95ea92d76e', 'Hydraulic Survey & Design Approval', 'River current modeling and pier geotechnical soil clearance', 1, '2023-08-31', '2023-09-10', 'completed', 100.00),
('9bc60403-2537-5c6c-9f83-61c1a465b2e7', '95649fe2-b70d-5bf9-a9b1-fb95ea92d76e', 'River Bed Deep Caissons Placement', '24 deep-well reinforced foundations', 2, '2024-03-31', '2024-04-20', 'completed', 100.00),
('ca84c13a-41da-5c71-8151-1ff774bbca4b', '95649fe2-b70d-5bf9-a9b1-fb95ea92d76e', 'Main Pylon A & B Construction', 'Slip-form concrete vertical towers', 3, '2024-10-31', NULL, 'in-progress', 55.00),
('e356e6c3-4560-5b6e-82b4-02d7d7995cd9', '95649fe2-b70d-5bf9-a9b1-fb95ea92d76e', 'Stay Cable Installation & Tensioning', 'High-tensile zinc-coated stay cables', 4, '2025-02-28', NULL, 'pending', 0.00)
ON CONFLICT (id) DO UPDATE SET
    status = EXCLUDED.status,
    progress = EXCLUDED.progress;

-- ------------------------------------------------------------------------------
-- 6. SEED: Engineering Site Inspections & Audits
-- ------------------------------------------------------------------------------
INSERT INTO inspections (id, project_id, inspector_id, inspector_name, inspection_date, inspection_type, findings, quality_score, remarks, latitude, longitude) VALUES
('8d1f042a-e2ce-51b3-af6a-8a7054f71ee9', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'afae61f2-a04a-5567-9940-2e20a4befe3b', 'Rahul Saxena', '2024-08-10', 'Structural Quality Audit', 'Bituminous layering density complies with IRC:SP:84 standards. Minor shoulder erosion observed at KM 42.', 92.50, 'Contractor instructed to fortify drainage culvert.', 22.731000, 75.882000),
('34122611-6f49-5807-9ddd-8d228f9ea4e2', '95649fe2-b70d-5bf9-a9b1-fb95ea92d76e', 'afae61f2-a04a-5567-9940-2e20a4befe3b', 'Rahul Saxena', '2024-09-15', 'Underwater Geotechnical Sonar', 'Caisson foundation scouring within permissible limits. No lateral pier tilting detected.', 94.00, 'All underwater accelerometer telemetry nominal.', 22.752100, 77.729500),
('45b42768-d8d0-552b-8387-f71765f351de', '75def93f-05cf-5bae-8552-a2fed4744a90', 'afae61f2-a04a-5567-9940-2e20a4befe3b', 'Rahul Saxena', '2024-10-02', 'Smart Utility Network Inspection', 'Underground optical fiber conduit and IoT sensor arrays tested for waterproof integrity.', 96.00, 'Zone 1 & 2 integration certified.', 23.261000, 77.414000)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 7. SEED: AI Risks and Early Warning Log
-- ------------------------------------------------------------------------------
INSERT INTO risks (id, project_id, risk_title, risk_description, risk_category, severity, probability, risk_score, status, mitigation_plan, assigned_to) VALUES
('25e31a5d-9535-5eeb-8d7f-b0418605980f', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Labour Deficit in Sections 4-7', '38% shortage in skilled asphalt machine operators and heavy plant mechanics.', 'Workforce & Labor', 'High', 'High', 78, 'Identified', 'Authorize expedited contractor inter-district workforce redeployment and sub-contracting.', 'Rajesh Kumar Sharma'),
('be9cd757-0060-5bdb-a599-a9a22ece2667', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Structural Steel Commodity Inflation', 'Wholesale TMT bar price escalation of 18% over the approved DPR schedule.', 'Financial & Budget', 'High', 'Medium', 72, 'Under Review', 'Invoke price escalation clause 48.2 with state finance committee verification.', 'Rahul Saxena'),
('ed76b3a9-eca8-58c9-959e-5603407fb4e1', '95649fe2-b70d-5bf9-a9b1-fb95ea92d76e', 'High-Tensile Cable Import Delay', 'International maritime shipping congestion delaying specialized stay cables.', 'Supply Chain', 'High', 'Medium', 65, 'Identified', 'Source certified alternative domestic steel rope manufacturer in Bhilai.', 'Priya Desai'),
('b6888eb9-1fb7-5699-91e6-6ed35c5ad872', '5ca3b226-7ca5-5501-a1bf-ad7a82368c32', 'Utility Relocation Bottleneck', '132 kV power transmission line relocation pending state electricity board clearance.', 'Regulatory Clearance', 'Critical', 'High', 88, 'Identified', 'Emergency inter-ministerial coordination meeting convened with MPPTCL chairman.', 'Manoj Pathak')
ON CONFLICT (id) DO UPDATE SET
    status = EXCLUDED.status,
    risk_score = EXCLUDED.risk_score;

-- ------------------------------------------------------------------------------
-- 8. SEED: Early Warning Notification Alerts
-- ------------------------------------------------------------------------------
INSERT INTO alerts (id, project_id, title, message, alert_type, severity, status, recipient_id, factors, recommendation) VALUES
('d47a250f-931b-5255-a831-1019ac5f19a7', '4d9f98c4-f007-5b61-b7a8-bc3491950710', 'Critical Labour Shortage Alert', 'Indore–Bhopal Highway: Labour shortage (38% deficit) detected in Sections 4-7. Predicted to add 18 days delay.', 'danger', 'Critical', 'active', 'afae61f2-a04a-5567-9940-2e20a4befe3b', '["Labour shortage in Section 4-7", "Steel delivery delayed by 12 days", "Monsoon runoff damage in culverts"]'::jsonb, 'Deploy 120 skilled workers from neighbouring regional depot within 72 hours.'),
('c2da46fb-86cd-54c8-ba09-eca486b97b52', '95649fe2-b70d-5bf9-a9b1-fb95ea92d76e', 'Budget Variance Warning', 'Narmada River Bridge: 12% steel price overrun predicted based on commodity market index trajectory.', 'warning', 'High', 'active', 'afae61f2-a04a-5567-9940-2e20a4befe3b', '["Steel price rise: +18%", "Cement supply variance: +8%", "Labour rate inflation: +6%"]'::jsonb, 'Recommend procurement hedging and state treasury budget reallocation approval.'),
('58130810-4b71-57c7-bca7-901864715e8c', '5ca3b226-7ca5-5501-a1bf-ad7a82368c32', 'Statutory Clearance Deadlock', 'Jabalpur Ring Road Flyover: 132 kV high-tension overhead cable relocation approval delayed by 3 weeks.', 'danger', 'Critical', 'active', 'afae61f2-a04a-5567-9940-2e20a4befe3b', '["Power board clearance delayed", "Heavy crane idling costs mounting"]'::jsonb, 'Escalate to State Chief Secretary Infrastructure Task Force immediately.'),
('65500387-a2de-5ce1-80ae-b6b7f147dfd3', '75def93f-05cf-5bae-8552-a2fed4744a90', 'Milestone Verified Successfully', 'Bhopal Smart Road: Zone 1 & 2 IoT traffic sensors and ducting passed engineering stress test.', 'success', 'Low', 'active', 'afae61f2-a04a-5567-9940-2e20a4befe3b', '["IoT sensors online", "Pavement stress index: 96%"]'::jsonb, 'Proceed with Phase 3 smart lighting and cycle track commissioning.')
ON CONFLICT (id) DO UPDATE SET
    status = EXCLUDED.status;
