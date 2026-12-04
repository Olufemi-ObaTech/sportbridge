-- =============================================================================
-- SportBridge — Seed 60 Mixed Users (All Roles, Sub-roles, Global)
-- Safe to re-run: skips existing emails using ON CONFLICT
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- ─── Clean up test users (safe to re-run) ───────────────────────────────────
DO $$
DECLARE
  test_ids UUID[];
BEGIN
  -- Get all test user IDs
  SELECT ARRAY_AGG(id) INTO test_ids FROM auth.users WHERE email LIKE '%@sportbridge.test';
  
  IF test_ids IS NOT NULL THEN
    -- Delete related data (suppress errors if tables don't have expected columns)
    BEGIN DELETE FROM public.players        WHERE profile_id = ANY(test_ids); EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN DELETE FROM public.coach_profiles WHERE profile_id = ANY(test_ids); EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN DELETE FROM public.agent_profiles WHERE profile_id = ANY(test_ids); EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN DELETE FROM public.clubs          WHERE owner_id   = ANY(test_ids); EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN DELETE FROM public.profiles       WHERE id         = ANY(test_ids); EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN DELETE FROM auth.users            WHERE id         = ANY(test_ids); EXCEPTION WHEN OTHERS THEN NULL; END;
  END IF;
END $$;

-- ─── 20 PLAYERS ───────────────────────────────────────────────────────────────
DO $$
DECLARE
  r RECORD;
  uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('Marcus Okafor',    'marcus.okafor@sportbridge.test',    'Nigeria',      'Lagos',         'Striker',                 22, 182, 'right', 'Free Agent'),
    ('Joao Silva',       'joao.silva@sportbridge.test',       'Brazil',       'Sao Paulo',     'Attacking Mid',           24, 175, 'right', 'Under Contract'),
    ('Emily Chen',       'emily.chen@sportbridge.test',       'China',        'Beijing',       'Right Wing',              20, 168, 'left',  'Free Agent'),
    ('Luca Rossi',       'luca.rossi@sportbridge.test',       'Italy',        'Milan',         'Centre Back',             26, 190, 'right', 'Under Contract'),
    ('Ahmed Hassan',     'ahmed.hassan@sportbridge.test',     'Egypt',        'Cairo',         'Central Mid',             23, 178, 'right', 'Free Agent'),
    ('Sofia Martinez',   'sofia.martinez@sportbridge.test',   'Spain',        'Barcelona',     'Left Back',               21, 170, 'left',  'Free Agent'),
    ('Jamal Williams',   'jamal.williams@sportbridge.test',   'England',      'London',        'Defensive Mid',           25, 183, 'right', 'Under Contract'),
    ('Pierre Dubois',    'pierre.dubois@sportbridge.test',    'France',       'Paris',         'False 9',                 27, 179, 'left',  'On Loan'),
    ('Hiroshi Tanaka',   'hiroshi.tanaka@sportbridge.test',   'Japan',        'Tokyo',         'Right Back',              24, 176, 'right', 'Free Agent'),
    ('Carlos Mendez',    'carlos.mendez@sportbridge.test',    'Argentina',    'Buenos Aires',  'Centre Forward',          28, 185, 'right', 'Under Contract'),
    ('Anna Kowalski',    'anna.kowalski@sportbridge.test',    'Poland',       'Warsaw',        'Goalkeeper',              23, 182, 'right', 'Free Agent'),
    ('David Kim',        'david.kim@sportbridge.test',        'South Korea',  'Seoul',         'Box-to-Box Mid',          22, 174, 'right', 'Free Agent'),
    ('Fatima Rashid',    'fatima.rashid@sportbridge.test',    'UAE',          'Dubai',         'Left Wing',               20, 165, 'left',  'Free Agent'),
    ('Thomas Schmidt',   'thomas.schmidt@sportbridge.test',   'Germany',      'Munich',        'Sweeper',                 29, 188, 'right', 'Under Contract'),
    ('Isabella Santos',  'isabella.santos@sportbridge.test',  'Portugal',     'Lisbon',        'Right Wing Back',         21, 169, 'right', 'Free Agent'),
    ('Kwame Mensah',     'kwame.mensah@sportbridge.test',     'Ghana',        'Accra',         'Target Man',              26, 192, 'right', 'Under Contract'),
    ('Yuki Nakamura',    'yuki.nakamura@sportbridge.test',    'Japan',        'Osaka',         'Advanced Playmaker',      24, 172, 'left',  'Free Agent'),
    ('Hassan Abdullahi', 'hassan.abdullahi@sportbridge.test', 'Sudan',        'Khartoum',      'Centre Back',             25, 189, 'right', 'Free Agent'),
    ('Maria Lopez',      'maria.lopez@sportbridge.test',      'Mexico',       'Mexico City',   'Inverted Left Winger',    22, 167, 'right', 'Free Agent'),
    ('Viktor Petrov',    'viktor.petrov@sportbridge.test',    'Russia',       'Moscow',        'Poacher',                 27, 181, 'right', 'Under Contract')
  ) AS t(full_name,email,country,city,position,age,height_cm,foot,availability)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid, r.email, crypt('Password123!',gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW());

    INSERT INTO public.profiles (id,email,full_name,role,status,verification_status,country,city,created_at,updated_at)
    VALUES (uid, r.email, r.full_name, 'player', 'active', 'verified', r.country, r.city, NOW(), NOW());

    INSERT INTO public.players (profile_id,display_name,position,age,height_cm,foot,preferred_foot,country,nationality,availability,is_public,updated_at)
    VALUES (uid, r.full_name, r.position, r.age::INT, r.height_cm::INT, r.foot, r.foot, r.country, r.country, r.availability, true, NOW());
  END LOOP;
END $$;

-- ─── 15 COACHES ───────────────────────────────────────────────────────────────
DO $$
DECLARE
  r RECORD;
  uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('Roberto Mancini Jr', 'roberto.mancini@sportbridge.test',  'Italy',        'Rome',          'Head Coach',                      'UEFA Pro License'),
    ('Sarah Thompson',     'sarah.thompson@sportbridge.test',   'England',      'Manchester',    'Assistant Coach',                 'UEFA A License'),
    ('Diego Fernandez',    'diego.fernandez@sportbridge.test',  'Spain',        'Madrid',        'Goalkeeping Coach',               'UEFA B License'),
    ('Akira Yamamoto',     'akira.yamamoto@sportbridge.test',   'Japan',        'Yokohama',      'Fitness Coach',                   'AFC A License'),
    ('Elena Popescu',      'elena.popescu@sportbridge.test',    'Romania',      'Bucharest',     'Youth Academy Coach',             'UEFA B License'),
    ('Mohamed El-Sayed',   'mohamed.elsayed@sportbridge.test',  'Egypt',        'Alexandria',    'Set-Piece Coach',                 'CAF A License'),
    ('Carla Gonzalez',     'carla.gonzalez@sportbridge.test',   'Mexico',       'Guadalajara',   'Strength & Conditioning Coach',   'CONCACAF B License'),
    ('Patrick OBrien',     'patrick.obrien@sportbridge.test',   'Ireland',      'Dublin',        'First Team Manager',              'UEFA Pro License'),
    ('Leila Mansour',      'leila.mansour@sportbridge.test',    'Lebanon',      'Beirut',        'Under-23 Manager',                'AFC B License'),
    ('Hans Mueller',       'hans.mueller@sportbridge.test',     'Germany',      'Berlin',        'Sporting Director',               'UEFA Pro License'),
    ('Grace Nkomo',        'grace.nkomo@sportbridge.test',      'South Africa', 'Johannesburg',  'Womens Team Coach',               'CAF A License'),
    ('Ravi Patel',         'ravi.patel@sportbridge.test',       'India',        'Mumbai',        'Elite Development Coach',         'AFC C License'),
    ('Olga Ivanova',       'olga.ivanova@sportbridge.test',     'Ukraine',      'Kyiv',          'Sport Psychologist',              'UEFA B License'),
    ('Santiago Ramirez',   'santiago.ramirez@sportbridge.test', 'Colombia',     'Bogota',        'Technical Director',              'CONMEBOL Pro License'),
    ('Yuki Sato',          'yuki.sato@sportbridge.test',        'Japan',        'Nagoya',        'U18 Coach',                       'AFC B License')
  ) AS t(full_name,email,country,city,preferred_role,coaching_licence)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid, r.email, crypt('Password123!',gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW());

    INSERT INTO public.profiles (id,email,full_name,role,status,verification_status,country,city,created_at,updated_at)
    VALUES (uid, r.email, r.full_name, 'coach', 'active', 'verified', r.country, r.city, NOW(), NOW());

    INSERT INTO public.coach_profiles (profile_id,user_id,preferred_role,coaching_licence,country,nationality,is_public,updated_at)
    VALUES (uid, uid, r.preferred_role, r.coaching_licence, r.country, r.country, true, NOW());
  END LOOP;
END $$;

-- ─── 10 AGENTS ────────────────────────────────────────────────────────────────
DO $$
DECLARE
  r RECORD;
  uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('Jonathan King',    'jonathan.king@sportbridge.test',   'England',      'London',       'Licensed FIFA Agent',      'Premier League'),
    ('Gabriella Rossi',  'gabriella.rossi@sportbridge.test', 'Italy',        'Turin',        'Licensed National Agent',  'Serie A'),
    ('Abdul Rahman',     'abdul.rahman@sportbridge.test',    'Saudi Arabia', 'Riyadh',       'Licensed FIFA Agent',      'Saudi Pro League'),
    ('Kim Min-ho',       'kim.minho@sportbridge.test',       'South Korea',  'Busan',        'Club Scout',               'K League 1'),
    ('Natasha Ivanov',   'natasha.ivanov@sportbridge.test',  'Russia',       'St Petersburg','International Scout',      'Russian Premier League'),
    ('Carlos Vega',      'carlos.vega@sportbridge.test',     'Spain',        'Valencia',     'Player Intermediary',      'La Liga'),
    ('Fatou Diallo',     'fatou.diallo@sportbridge.test',    'Senegal',      'Dakar',        'Regional Scout',           'Ligue 1 Senegal'),
    ('Marcus Johansson', 'marcus.johansson@sportbridge.test','Sweden',       'Stockholm',    'Chief Scout',              'Allsvenskan'),
    ('Priya Sharma',     'priya.sharma@sportbridge.test',    'India',        'Delhi',        'Agent & Scout',            'Indian Super League'),
    ('Luis Torres',      'luis.torres@sportbridge.test',     'Uruguay',      'Montevideo',   'Club Intermediary',        'Primera Division')
  ) AS t(full_name,email,country,city,agent_type,league)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid, r.email, crypt('Password123!',gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW());

    INSERT INTO public.profiles (id,email,full_name,role,status,verification_status,country,city,agent_type,leagues,created_at,updated_at)
    VALUES (uid, r.email, r.full_name, 'agent', 'active', 'verified', r.country, r.city, r.agent_type, ARRAY[r.league], NOW(), NOW());

    INSERT INTO public.agent_profiles (profile_id,user_id,agency_name,country,is_public,updated_at)
    VALUES (uid, uid, r.full_name || ' Agency', r.country, true, NOW());
  END LOOP;
END $$;

-- ─── 10 SPORTS ANALYSTS ───────────────────────────────────────────────────────
DO $$
DECLARE
  r RECORD;
  uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('David Martinez',   'david.martinez@sportbridge.test',   'Spain',        'Seville',       'Performance Analyst'),
    ('Aisha Mohammed',   'aisha.mohammed@sportbridge.test',   'Nigeria',      'Abuja',         'Video Analyst'),
    ('Liam OConnor',     'liam.oconnor@sportbridge.test',     'Ireland',      'Cork',          'Data Analyst'),
    ('Yuki Tanaka',      'yuki.tanaka.analyst@sportbridge.test','Japan',       'Fukuoka',       'Recruitment Analyst'),
    ('Isabelle Dupont',  'isabelle.dupont@sportbridge.test',  'France',       'Lyon',          'Tactical Analyst'),
    ('Omar Khalil',      'omar.khalil@sportbridge.test',      'Jordan',       'Amman',         'Opposition Analyst'),
    ('Sophia Andersson', 'sophia.andersson@sportbridge.test', 'Sweden',       'Gothenburg',    'Head of Analysis'),
    ('Chen Wei',         'chen.wei@sportbridge.test',         'China',        'Shanghai',      'Data Analyst'),
    ('Thabo Nkosi',      'thabo.nkosi@sportbridge.test',      'South Africa', 'Cape Town',     'Performance Analyst'),
    ('Maria Costa',      'maria.costa@sportbridge.test',      'Brazil',       'Rio de Janeiro','Biomechanics Analyst')
  ) AS t(full_name,email,country,city,sub_role)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid, r.email, crypt('Password123!',gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW());

    INSERT INTO public.profiles (id,email,full_name,role,status,verification_status,country,city,sub_roles,created_at,updated_at)
    VALUES (uid, r.email, r.full_name, 'sports_analyst', 'active', 'verified', r.country, r.city, ARRAY[r.sub_role], NOW(), NOW());
  END LOOP;
END $$;

-- ─── 5 ACADEMIES / CLUBS ──────────────────────────────────────────────────────
DO $$
DECLARE
  r RECORD;
  uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('FC Lagos Academy',          'admin.fclagos@sportbridge.test',    'Nigeria',     'Lagos',       'Premier League Nigeria'),
    ('Barcelona Youth System',    'admin.barcayouth@sportbridge.test', 'Spain',       'Barcelona',   'La Masia'),
    ('Manchester United Academy', 'admin.muacademy@sportbridge.test',  'England',     'Manchester',  'Premier League 2'),
    ('Santos FC Academy',         'admin.santosfc@sportbridge.test',   'Brazil',      'Sao Paulo',   'Brasileiro Sub-20'),
    ('Ajax Youth Academy',        'admin.ajaxacademy@sportbridge.test','Netherlands', 'Amsterdam',   'Eredivisie U21')
  ) AS t(name,email,country,city,league)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid, r.email, crypt('Password123!',gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW());

    INSERT INTO public.profiles (id,email,full_name,role,status,verification_status,country,city,created_at,updated_at)
    VALUES (uid, r.email, r.name || ' Admin', 'academy', 'active', 'verified', r.country, r.city, NOW(), NOW());

    INSERT INTO public.clubs (owner_id,club_name,country,city,league,is_verified,is_public,created_at,updated_at)
    VALUES (uid, r.name, r.country, r.city, r.league, true, true, NOW(), NOW());
  END LOOP;
END $$;

-- ─── Final count ──────────────────────────────────────────────────────────────
SELECT
  'SEED COMPLETE' AS status,
  (SELECT COUNT(*) FROM auth.users   WHERE email LIKE '%@sportbridge.test') AS total_users,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'player')         AS players,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'coach')          AS coaches,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'agent')          AS agents,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'sports_analyst') AS analysts,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'academy')        AS academies;
