-- =============================================================================
-- SportBridge — Seed 60 Mixed Users (trigger-safe)
-- The handle_new_user trigger auto-creates profiles + player rows on auth.users insert.
-- So we: INSERT auth.users → trigger creates profile+player → we UPDATE both with real data.
-- RUN STEP1-cleanup.sql first (must show 0,0), then run this file.
-- All passwords: Password123!
-- =============================================================================

-- ─── 20 PLAYERS ───────────────────────────────────────────────────────────────
DO $$
DECLARE r RECORD; uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('Marcus Okafor',    'marcus.okafor@sportbridge.test',    'Nigeria',     'Lagos',        'Striker',              22,182,'right','available_now'),
    ('Joao Silva',       'joao.silva@sportbridge.test',       'Brazil',      'Sao Paulo',    'Attacking Mid',        24,175,'right','under_contract'),
    ('Emily Chen',       'emily.chen@sportbridge.test',       'China',       'Beijing',      'Right Wing',           20,168,'left', 'available_now'),
    ('Luca Rossi',       'luca.rossi@sportbridge.test',       'Italy',       'Milan',        'Centre Back',          26,190,'right','under_contract'),
    ('Ahmed Hassan',     'ahmed.hassan@sportbridge.test',     'Egypt',       'Cairo',        'Central Mid',          23,178,'right','available_now'),
    ('Sofia Martinez',   'sofia.martinez@sportbridge.test',   'Spain',       'Barcelona',    'Left Back',            21,170,'left', 'available_jan_2027'),
    ('Jamal Williams',   'jamal.williams@sportbridge.test',   'England',     'London',       'Defensive Mid',        25,183,'right','under_contract'),
    ('Pierre Dubois',    'pierre.dubois@sportbridge.test',    'France',      'Paris',        'False 9',              27,179,'left', 'available_jul_2027'),
    ('Hiroshi Tanaka',   'hiroshi.tanaka@sportbridge.test',   'Japan',       'Tokyo',        'Right Back',           24,176,'right','available_now'),
    ('Carlos Mendez',    'carlos.mendez@sportbridge.test',    'Argentina',   'Buenos Aires', 'Centre Forward',       28,185,'right','under_contract'),
    ('Anna Kowalski',    'anna.kowalski@sportbridge.test',    'Poland',      'Warsaw',       'Goalkeeper',           23,182,'right','available_now'),
    ('David Kim',        'david.kim@sportbridge.test',        'South Korea', 'Seoul',        'Box-to-Box Mid',       22,174,'right','available_jan_2027'),
    ('Fatima Rashid',    'fatima.rashid@sportbridge.test',    'UAE',         'Dubai',        'Left Wing',            20,165,'left', 'available_now'),
    ('Thomas Schmidt',   'thomas.schmidt@sportbridge.test',   'Germany',     'Munich',       'Sweeper',              29,188,'right','under_contract'),
    ('Isabella Santos',  'isabella.santos@sportbridge.test',  'Portugal',    'Lisbon',       'Right Wing Back',      21,169,'right','available_now'),
    ('Kwame Mensah',     'kwame.mensah@sportbridge.test',     'Ghana',       'Accra',        'Target Man',           26,192,'right','under_contract'),
    ('Yuki Nakamura',    'yuki.nakamura@sportbridge.test',    'Japan',       'Osaka',        'Advanced Playmaker',   24,172,'left', 'available_now'),
    ('Hassan Abdullahi', 'hassan.abdullahi@sportbridge.test', 'Sudan',       'Khartoum',     'Centre Back',          25,189,'right','available_jul_2027'),
    ('Maria Lopez',      'maria.lopez@sportbridge.test',      'Mexico',      'Mexico City',  'Inverted Left Winger', 22,167,'right','available_now'),
    ('Viktor Petrov',    'viktor.petrov@sportbridge.test',    'Russia',      'Moscow',       'Poacher',              27,181,'right','under_contract')
  ) AS t(full_name,email,country,city,position,age,height_cm,foot,availability)
  LOOP
    -- Insert auth user (trigger auto-creates profile + player row)
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid,r.email,crypt('Password123!',gen_salt('bf')),NOW(),
      '{"provider":"email","providers":["email"]}',
      json_build_object('full_name',r.full_name,'role','player')::jsonb,
      NOW(),NOW());

    -- Update profile with full data (trigger may have created a minimal row)
    UPDATE public.profiles SET
      full_name=r.full_name, role='player', status='active',
      verification_status='verified', country=r.country, city=r.city, updated_at=NOW()
    WHERE id=uid;

    -- Update player row with full data (trigger created it already)
    UPDATE public.players SET
      display_name=r.full_name, position=r.position, age=r.age::INT,
      height_cm=r.height_cm::INT, foot=r.foot, preferred_foot=r.foot,
      country=r.country, nationality=r.country, availability=r.availability,
      is_public=true, updated_at=NOW()
    WHERE profile_id=uid;
  END LOOP;
END $$;

-- ─── 15 COACHES ───────────────────────────────────────────────────────────────
DO $$
DECLARE r RECORD; uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('Roberto Mancini Jr', 'roberto.mancini@sportbridge.test',  'Italy',        'Rome',         'Head Coach'),
    ('Sarah Thompson',     'sarah.thompson@sportbridge.test',   'England',      'Manchester',   'Assistant Coach'),
    ('Diego Fernandez',    'diego.fernandez@sportbridge.test',  'Spain',        'Madrid',       'Goalkeeping Coach'),
    ('Akira Yamamoto',     'akira.yamamoto@sportbridge.test',   'Japan',        'Yokohama',     'Fitness Coach'),
    ('Elena Popescu',      'elena.popescu@sportbridge.test',    'Romania',      'Bucharest',    'Youth Academy Coach'),
    ('Mohamed El-Sayed',   'mohamed.elsayed@sportbridge.test',  'Egypt',        'Alexandria',   'Set-Piece Coach'),
    ('Carla Gonzalez',     'carla.gonzalez@sportbridge.test',   'Mexico',       'Guadalajara',  'Strength & Conditioning Coach'),
    ('Patrick OBrien',     'patrick.obrien@sportbridge.test',   'Ireland',      'Dublin',       'First Team Manager'),
    ('Leila Mansour',      'leila.mansour@sportbridge.test',    'Lebanon',      'Beirut',       'Under-23 Manager'),
    ('Hans Mueller',       'hans.mueller@sportbridge.test',     'Germany',      'Berlin',       'Sporting Director'),
    ('Grace Nkomo',        'grace.nkomo@sportbridge.test',      'South Africa', 'Johannesburg', 'Womens Team Coach'),
    ('Ravi Patel',         'ravi.patel@sportbridge.test',       'India',        'Mumbai',       'Elite Development Coach'),
    ('Olga Ivanova',       'olga.ivanova@sportbridge.test',     'Ukraine',      'Kyiv',         'Sport Psychologist'),
    ('Santiago Ramirez',   'santiago.ramirez@sportbridge.test', 'Colombia',     'Bogota',       'Technical Director'),
    ('Yuki Sato',          'yuki.sato@sportbridge.test',        'Japan',        'Nagoya',       'U18 Coach')
  ) AS t(full_name,email,country,city,preferred_role)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid,r.email,crypt('Password123!',gen_salt('bf')),NOW(),
      '{"provider":"email","providers":["email"]}',
      json_build_object('full_name',r.full_name,'role','coach')::jsonb,
      NOW(),NOW());

    UPDATE public.profiles SET
      full_name=r.full_name, role='coach', status='active',
      verification_status='verified', country=r.country, city=r.city, updated_at=NOW()
    WHERE id=uid;

    INSERT INTO public.coach_profiles (user_id,full_name,preferred_role,nationality,is_public,updated_at)
    VALUES (uid,r.full_name,r.preferred_role,r.country,true,NOW())
    ON CONFLICT (user_id) DO UPDATE SET
      full_name=EXCLUDED.full_name, preferred_role=EXCLUDED.preferred_role,
      nationality=EXCLUDED.nationality, is_public=true, updated_at=NOW();
  END LOOP;
END $$;

-- ─── 10 AGENTS ────────────────────────────────────────────────────────────────
DO $$
DECLARE r RECORD; uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('Jonathan King',    'jonathan.king@sportbridge.test',    'England',      'London',        'Licensed FIFA Agent',     'Premier League'),
    ('Gabriella Rossi',  'gabriella.rossi@sportbridge.test',  'Italy',        'Turin',         'Licensed National Agent', 'Serie A'),
    ('Abdul Rahman',     'abdul.rahman@sportbridge.test',     'Saudi Arabia', 'Riyadh',        'Licensed FIFA Agent',     'Saudi Pro League'),
    ('Kim Min-ho',       'kim.minho@sportbridge.test',        'South Korea',  'Busan',         'Club Scout',              'K League 1'),
    ('Natasha Ivanov',   'natasha.ivanov@sportbridge.test',   'Russia',       'St Petersburg', 'International Scout',     'Russian Premier League'),
    ('Carlos Vega',      'carlos.vega@sportbridge.test',      'Spain',        'Valencia',      'Player Intermediary',     'La Liga'),
    ('Fatou Diallo',     'fatou.diallo@sportbridge.test',     'Senegal',      'Dakar',         'Regional Scout',          'Ligue 1 Senegal'),
    ('Marcus Johansson', 'marcus.johansson@sportbridge.test', 'Sweden',       'Stockholm',     'Chief Scout',             'Allsvenskan'),
    ('Priya Sharma',     'priya.sharma@sportbridge.test',     'India',        'Delhi',         'Agent & Scout',           'Indian Super League'),
    ('Luis Torres',      'luis.torres@sportbridge.test',      'Uruguay',      'Montevideo',    'Club Intermediary',       'Primera Division')
  ) AS t(full_name,email,country,city,agent_type,league)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid,r.email,crypt('Password123!',gen_salt('bf')),NOW(),
      '{"provider":"email","providers":["email"]}',
      json_build_object('full_name',r.full_name,'role','agent')::jsonb,
      NOW(),NOW());

    UPDATE public.profiles SET
      full_name=r.full_name, role='agent', status='active',
      verification_status='verified', country=r.country, city=r.city,
      agent_type=r.agent_type, leagues=ARRAY[r.league], updated_at=NOW()
    WHERE id=uid;

    INSERT INTO public.agent_profiles (user_id,agency_name,agent_type,nationality,is_public,updated_at)
    VALUES (uid,r.full_name||' Agency',r.agent_type,r.country,true,NOW())
    ON CONFLICT (user_id) DO UPDATE SET
      agency_name=EXCLUDED.agency_name, agent_type=EXCLUDED.agent_type,
      nationality=EXCLUDED.nationality, is_public=true, updated_at=NOW();
  END LOOP;
END $$;

-- ─── 10 SPORTS ANALYSTS ───────────────────────────────────────────────────────
DO $$
DECLARE r RECORD; uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('David Martinez',   'david.martinez@sportbridge.test',      'Spain',        'Seville',        'Performance Analyst'),
    ('Aisha Mohammed',   'aisha.mohammed@sportbridge.test',      'Nigeria',      'Abuja',          'Video Analyst'),
    ('Liam OConnor',     'liam.oconnor@sportbridge.test',        'Ireland',      'Cork',           'Data Analyst'),
    ('Yuki Tanaka',      'yuki.tanaka.analyst@sportbridge.test', 'Japan',        'Fukuoka',        'Recruitment Analyst'),
    ('Isabelle Dupont',  'isabelle.dupont@sportbridge.test',     'France',       'Lyon',           'Tactical Analyst'),
    ('Omar Khalil',      'omar.khalil@sportbridge.test',         'Jordan',       'Amman',          'Opposition Analyst'),
    ('Sophia Andersson', 'sophia.andersson@sportbridge.test',    'Sweden',       'Gothenburg',     'Head of Analysis'),
    ('Chen Wei',         'chen.wei@sportbridge.test',            'China',        'Shanghai',       'Data Analyst'),
    ('Thabo Nkosi',      'thabo.nkosi@sportbridge.test',         'South Africa', 'Cape Town',      'Performance Analyst'),
    ('Maria Costa',      'maria.costa@sportbridge.test',         'Brazil',       'Rio de Janeiro', 'Biomechanics Analyst')
  ) AS t(full_name,email,country,city,sub_role)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid,r.email,crypt('Password123!',gen_salt('bf')),NOW(),
      '{"provider":"email","providers":["email"]}',
      json_build_object('full_name',r.full_name,'role','sports_analyst')::jsonb,
      NOW(),NOW());

    UPDATE public.profiles SET
      full_name=r.full_name, role='sports_analyst', status='active',
      verification_status='verified', country=r.country, city=r.city,
      sub_roles=ARRAY[r.sub_role], updated_at=NOW()
    WHERE id=uid;

    INSERT INTO public.coach_profiles (user_id,full_name,preferred_role,nationality,is_public,updated_at)
    VALUES (uid,r.full_name,r.sub_role,r.country,true,NOW())
    ON CONFLICT (user_id) DO UPDATE SET
      full_name=EXCLUDED.full_name, preferred_role=EXCLUDED.preferred_role,
      nationality=EXCLUDED.nationality, is_public=true, updated_at=NOW();
  END LOOP;
END $$;

-- ─── 5 ACADEMIES ──────────────────────────────────────────────────────────────
DO $$
DECLARE r RECORD; uid UUID;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('FC Lagos Academy',          'admin.fclagos@sportbridge.test',    'Nigeria',     'Lagos',      'Premier League Nigeria'),
    ('Barcelona Youth System',    'admin.barcayouth@sportbridge.test', 'Spain',       'Barcelona',  'La Masia'),
    ('Manchester United Academy', 'admin.muacademy@sportbridge.test',  'England',     'Manchester', 'Premier League 2'),
    ('Santos FC Academy',         'admin.santosfc@sportbridge.test',   'Brazil',      'Sao Paulo',  'Brasileiro Sub-20'),
    ('Ajax Youth Academy',        'admin.ajaxacademy@sportbridge.test','Netherlands', 'Amsterdam',  'Eredivisie U21')
  ) AS t(name,email,country,city,league)
  LOOP
    uid := gen_random_uuid();
    INSERT INTO auth.users (id,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at)
    VALUES (uid,r.email,crypt('Password123!',gen_salt('bf')),NOW(),
      '{"provider":"email","providers":["email"]}',
      json_build_object('full_name',r.name||' Admin','role','academy')::jsonb,
      NOW(),NOW());

    UPDATE public.profiles SET
      full_name=r.name||' Admin', role='academy', status='active',
      verification_status='verified', country=r.country, city=r.city, updated_at=NOW()
    WHERE id=uid;

    INSERT INTO public.clubs (owner_id,club_name,country,city,league,is_verified,is_public,created_at,updated_at)
    VALUES (uid,r.name,r.country,r.city,r.league,true,true,NOW(),NOW())
    ON CONFLICT (owner_id) DO UPDATE SET
      club_name=EXCLUDED.club_name, league=EXCLUDED.league, updated_at=NOW();
  END LOOP;
END $$;

-- ─── Final Summary ────────────────────────────────────────────────────────────
SELECT
  'SEED COMPLETE' AS status,
  (SELECT COUNT(*) FROM auth.users   WHERE email LIKE '%@sportbridge.test') AS total_users,
  (SELECT COUNT(*) FROM public.profiles WHERE role='player')         AS players,
  (SELECT COUNT(*) FROM public.profiles WHERE role='coach')          AS coaches,
  (SELECT COUNT(*) FROM public.profiles WHERE role='agent')          AS agents,
  (SELECT COUNT(*) FROM public.profiles WHERE role='sports_analyst') AS analysts,
  (SELECT COUNT(*) FROM public.profiles WHERE role='academy')        AS academies;
