-- =============================================================================
-- SportBridge — Seed 60 Mixed Users (All Roles, Sub-roles, Global)
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- =============================================================================

-- ─── 20 PLAYERS (various positions, ages, countries) ─────────────────────────
DO $$
DECLARE
  player_data RECORD;
  user_id UUID;
  profile_id UUID;
BEGIN
  FOR player_data IN
    SELECT * FROM (VALUES
      ('Marcus Okafor', 'marcus.okafor@sportbridge.test', 'Nigeria', 'Lagos', 'Striker', 22, 182, 'right', 'Free Agent'),
      ('João Silva', 'joao.silva@sportbridge.test', 'Brazil', 'São Paulo', 'Attacking Mid', 24, 175, 'right', 'Under Contract'),
      ('Emily Chen', 'emily.chen@sportbridge.test', 'China', 'Beijing', 'Right Wing', 20, 168, 'left', 'Free Agent'),
      ('Luca Rossi', 'luca.rossi@sportbridge.test', 'Italy', 'Milan', 'Centre Back', 26, 190, 'right', 'Under Contract'),
      ('Ahmed Hassan', 'ahmed.hassan@sportbridge.test', 'Egypt', 'Cairo', 'Central Mid', 23, 178, 'right', 'Free Agent'),
      ('Sofia Martinez', 'sofia.martinez@sportbridge.test', 'Spain', 'Barcelona', 'Left Back', 21, 170, 'left', 'Free Agent'),
      ('Jamal Williams', 'jamal.williams@sportbridge.test', 'England', 'London', 'Defensive Mid', 25, 183, 'right', 'Under Contract'),
      ('Pierre Dubois', 'pierre.dubois@sportbridge.test', 'France', 'Paris', 'False 9', 27, 179, 'left', 'On Loan'),
      ('Hiroshi Tanaka', 'hiroshi.tanaka@sportbridge.test', 'Japan', 'Tokyo', 'Right Back', 24, 176, 'right', 'Free Agent'),
      ('Carlos Mendez', 'carlos.mendez@sportbridge.test', 'Argentina', 'Buenos Aires', 'Centre Forward', 28, 185, 'right', 'Under Contract'),
      ('Anna Kowalski', 'anna.kowalski@sportbridge.test', 'Poland', 'Warsaw', 'Goalkeeper', 23, 182, 'right', 'Free Agent'),
      ('David Kim', 'david.kim@sportbridge.test', 'South Korea', 'Seoul', 'Box-to-Box Mid', 22, 174, 'right', 'Free Agent'),
      ('Fatima Al-Rashid', 'fatima.alrashid@sportbridge.test', 'UAE', 'Dubai', 'Left Wing', 20, 165, 'left', 'Free Agent'),
      ('Thomas Schmidt', 'thomas.schmidt@sportbridge.test', 'Germany', 'Munich', 'Sweeper', 29, 188, 'right', 'Under Contract'),
      ('Isabella Santos', 'isabella.santos@sportbridge.test', 'Portugal', 'Lisbon', 'Right Wing Back', 21, 169, 'right', 'Free Agent'),
      ('Kwame Mensah', 'kwame.mensah@sportbridge.test', 'Ghana', 'Accra', 'Target Man', 26, 192, 'right', 'Under Contract'),
      ('Yuki Nakamura', 'yuki.nakamura@sportbridge.test', 'Japan', 'Osaka', 'Advanced Playmaker', 24, 172, 'left', 'Free Agent'),
      ('Hassan Abdullahi', 'hassan.abdullahi@sportbridge.test', 'Sudan', 'Khartoum', 'Centre Back', 25, 189, 'right', 'Free Agent'),
      ('Maria Lopez', 'maria.lopez@sportbridge.test', 'Mexico', 'Mexico City', 'Inverted Left Winger', 22, 167, 'right', 'Free Agent'),
      ('Viktor Petrov', 'viktor.petrov@sportbridge.test', 'Russia', 'Moscow', 'Poacher', 27, 181, 'right', 'Under Contract')
    ) AS t(full_name, email, country, city, position, age, height_cm, foot, availability)
  LOOP
    -- Create auth user
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES (
      gen_random_uuid(),
      player_data.email,
      crypt('Password123!', gen_salt('bf')),
      NOW(),
      '{"provider":"email","providers":["email"]}',
      '{}',
      NOW(),
      NOW()
    )
    RETURNING id INTO user_id;

    -- Create profile
    INSERT INTO public.profiles (id, email, full_name, role, status, verification_status, country, city, created_at, updated_at)
    VALUES (user_id, player_data.email, player_data.full_name, 'player', 'active', 'verified', player_data.country, player_data.city, NOW(), NOW())
    RETURNING id INTO profile_id;

    -- Create player record
    INSERT INTO public.players (profile_id, display_name, position, age, height_cm, foot, preferred_foot, country, nationality, availability, is_public, updated_at)
    VALUES (profile_id, player_data.full_name, player_data.position, player_data.age, player_data.height_cm, player_data.foot, player_data.foot, player_data.country, player_data.country, player_data.availability, true, NOW());
  END LOOP;
END $$;

-- ─── 15 COACHES (various sub-roles, countries) ───────────────────────────────
DO $$
DECLARE
  coach_data RECORD;
  user_id UUID;
  profile_id UUID;
BEGIN
  FOR coach_data IN
    SELECT * FROM (VALUES
      ('Roberto Mancini Jr.', 'roberto.mancini@sportbridge.test', 'Italy', 'Rome', 'Head Coach', 'UEFA Pro License'),
      ('Sarah Thompson', 'sarah.thompson@sportbridge.test', 'England', 'Manchester', 'Assistant Coach', 'UEFA A License'),
      ('Diego Fernandez', 'diego.fernandez@sportbridge.test', 'Spain', 'Madrid', 'Goalkeeping Coach', 'UEFA B License'),
      ('Akira Yamamoto', 'akira.yamamoto@sportbridge.test', 'Japan', 'Yokohama', 'Fitness Coach', 'AFC A License'),
      ('Elena Popescu', 'elena.popescu@sportbridge.test', 'Romania', 'Bucharest', 'Youth Academy Coach', 'UEFA B License'),
      ('Mohamed El-Sayed', 'mohamed.elsayed@sportbridge.test', 'Egypt', 'Alexandria', 'Set-Piece Coach', 'CAF A License'),
      ('Carla Gonzalez', 'carla.gonzalez@sportbridge.test', 'Mexico', 'Guadalajara', 'Strength & Conditioning Coach', 'CONCACAF B License'),
      ('Patrick O''Brien', 'patrick.obrien@sportbridge.test', 'Ireland', 'Dublin', 'First Team Manager', 'UEFA Pro License'),
      ('Leila Mansour', 'leila.mansour@sportbridge.test', 'Lebanon', 'Beirut', 'Under-23 Manager', 'AFC B License'),
      ('Hans Mueller', 'hans.mueller@sportbridge.test', 'Germany', 'Berlin', 'Sporting Director', 'UEFA Pro License'),
      ('Grace Nkomo', 'grace.nkomo@sportbridge.test', 'South Africa', 'Johannesburg', 'Women''s Team Coach', 'CAF A License'),
      ('Ravi Patel', 'ravi.patel@sportbridge.test', 'India', 'Mumbai', 'Elite Development Coach', 'AFC C License'),
      ('Olga Ivanova', 'olga.ivanova@sportbridge.test', 'Ukraine', 'Kyiv', 'Sport Psychologist', 'UEFA B License'),
      ('Santiago Ramirez', 'santiago.ramirez@sportbridge.test', 'Colombia', 'Bogotá', 'Technical Director', 'CONMEBOL Pro License'),
      ('Yuki Sato', 'yuki.sato@sportbridge.test', 'Japan', 'Nagoya', 'U18 Coach', 'AFC B License')
    ) AS t(full_name, email, country, city, preferred_role, coaching_licence)
  LOOP
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES (gen_random_uuid(), coach_data.email, crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW())
    RETURNING id INTO user_id;

    INSERT INTO public.profiles (id, email, full_name, role, status, verification_status, country, city, created_at, updated_at)
    VALUES (user_id, coach_data.email, coach_data.full_name, 'coach', 'active', 'verified', coach_data.country, coach_data.city, NOW(), NOW())
    RETURNING id INTO profile_id;

    INSERT INTO public.coach_profiles (profile_id, user_id, preferred_role, coaching_licence, country, nationality, is_public, updated_at)
    VALUES (profile_id, user_id, coach_data.preferred_role, coach_data.coaching_licence, coach_data.country, coach_data.country, true, NOW());
  END LOOP;
END $$;

-- ─── 10 AGENTS (various types, countries) ─────────────────────────────────────
DO $$
DECLARE
  agent_data RECORD;
  user_id UUID;
  profile_id UUID;
BEGIN
  FOR agent_data IN
    SELECT * FROM (VALUES
      ('Jonathan King', 'jonathan.king@sportbridge.test', 'England', 'London', 'Licensed FIFA Agent', '{"Premier League", "Championship"}'),
      ('Gabriella Rossi', 'gabriella.rossi@sportbridge.test', 'Italy', 'Turin', 'Licensed National Agent', '{"Serie A", "Serie B"}'),
      ('Abdul Rahman', 'abdul.rahman@sportbridge.test', 'Saudi Arabia', 'Riyadh', 'Licensed FIFA Agent', '{"Saudi Pro League"}'),
      ('Kim Min-ho', 'kim.minho@sportbridge.test', 'South Korea', 'Busan', 'Club Scout', '{"K League 1"}'),
      ('Natasha Ivanov', 'natasha.ivanov@sportbridge.test', 'Russia', 'Saint Petersburg', 'International Scout', '{"Russian Premier League"}'),
      ('Carlos Vega', 'carlos.vega@sportbridge.test', 'Spain', 'Valencia', 'Player Intermediary', '{"La Liga", "La Liga 2"}'),
      ('Fatou Diallo', 'fatou.diallo@sportbridge.test', 'Senegal', 'Dakar', 'Regional Scout', '{"Ligue 1 Senegal"}'),
      ('Marcus Johansson', 'marcus.johansson@sportbridge.test', 'Sweden', 'Stockholm', 'Chief Scout', '{"Allsvenskan"}'),
      ('Priya Sharma', 'priya.sharma@sportbridge.test', 'India', 'Delhi', 'Agent & Scout', '{"Indian Super League"}'),
      ('Luis Torres', 'luis.torres@sportbridge.test', 'Uruguay', 'Montevideo', 'Club Intermediary', '{"Primera División"}')
    ) AS t(full_name, email, country, city, agent_type, leagues)
  LOOP
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES (gen_random_uuid(), agent_data.email, crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW())
    RETURNING id INTO user_id;

    INSERT INTO public.profiles (id, email, full_name, role, status, verification_status, country, city, created_at, updated_at, agent_type, leagues)
    VALUES (user_id, agent_data.email, agent_data.full_name, 'agent', 'active', 'verified', agent_data.country, agent_data.city, NOW(), NOW(), agent_data.agent_type, agent_data.leagues::TEXT[])
    RETURNING id INTO profile_id;

    INSERT INTO public.agent_profiles (profile_id, user_id, agency_name, country, is_public, updated_at)
    VALUES (profile_id, user_id, agent_data.full_name || ' Agency', agent_data.country, true, NOW());
  END LOOP;
END $$;

-- ─── 10 SPORTS ANALYSTS (various specializations, countries) ──────────────────
DO $$
DECLARE
  analyst_data RECORD;
  user_id UUID;
  profile_id UUID;
BEGIN
  FOR analyst_data IN
    SELECT * FROM (VALUES
      ('David Martinez', 'david.martinez@sportbridge.test', 'Spain', 'Seville', 'Performance Analyst', '{"Wyscout", "Opta", "StatsBomb"}'),
      ('Aisha Mohammed', 'aisha.mohammed@sportbridge.test', 'Nigeria', 'Abuja', 'Video Analyst', '{"Hudl", "Sportscode"}'),
      ('Liam O''Connor', 'liam.oconnor@sportbridge.test', 'Ireland', 'Cork', 'Data Analyst', '{"Python", "R", "Tableau"}'),
      ('Yuki Tanaka', 'yuki.tanaka.analyst@sportbridge.test', 'Japan', 'Fukuoka', 'Recruitment Analyst', '{"TransferMarkt", "Wyscout"}'),
      ('Isabelle Dupont', 'isabelle.dupont@sportbridge.test', 'France', 'Lyon', 'Tactical Analyst', '{"InStat", "Opta"}'),
      ('Omar Khalil', 'omar.khalil@sportbridge.test', 'Jordan', 'Amman', 'Opposition Analyst', '{"Wyscout", "Hudl"}'),
      ('Sophia Andersson', 'sophia.andersson@sportbridge.test', 'Sweden', 'Gothenburg', 'Head of Analysis', '{"Opta", "StatsBomb", "Tableau"}'),
      ('Chen Wei', 'chen.wei@sportbridge.test', 'China', 'Shanghai', 'Data Analyst', '{"Python", "SQL", "PowerBI"}'),
      ('Thabo Nkosi', 'thabo.nkosi@sportbridge.test', 'South Africa', 'Cape Town', 'Performance Analyst', '{"Catapult", "Opta"}'),
      ('Maria Costa', 'maria.costa@sportbridge.test', 'Brazil', 'Rio de Janeiro', 'Biomechanics Analyst', '{"Vicon", "Qualisys"}')
    ) AS t(full_name, email, country, city, preferred_role, tools)
  LOOP
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES (gen_random_uuid(), analyst_data.email, crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW())
    RETURNING id INTO user_id;

    INSERT INTO public.profiles (id, email, full_name, role, status, verification_status, country, city, sub_roles, created_at, updated_at)
    VALUES (user_id, analyst_data.email, analyst_data.full_name, 'sports_analyst', 'active', 'verified', analyst_data.country, analyst_data.city, ARRAY[analyst_data.preferred_role], NOW(), NOW());
  END LOOP;
END $$;

-- ─── 5 ACADEMIES / CLUBS (various countries) ──────────────────────────────────
DO $$
DECLARE
  academy_data RECORD;
  user_id UUID;
  profile_id UUID;
  club_id UUID;
BEGIN
  FOR academy_data IN
    SELECT * FROM (VALUES
      ('FC Lagos Academy', 'admin@fclagos.test', 'Nigeria', 'Lagos', 'Premier League'),
      ('Barcelona Youth System', 'admin@barcayouth.test', 'Spain', 'Barcelona', 'La Masia'),
      ('Manchester United Academy', 'admin@muacademy.test', 'England', 'Manchester', 'Premier League 2'),
      ('Santos FC Academy', 'admin@santosfc.test', 'Brazil', 'São Paulo', 'Brasileiro Sub-20'),
      ('Ajax Youth Academy', 'admin@ajaxacademy.test', 'Netherlands', 'Amsterdam', 'Eredivisie U21')
    ) AS t(name, email, country, city, league)
  LOOP
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES (gen_random_uuid(), academy_data.email, crypt('Password123!', gen_salt('bf')), NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW())
    RETURNING id INTO user_id;

    INSERT INTO public.profiles (id, email, full_name, role, status, verification_status, country, city, created_at, updated_at)
    VALUES (user_id, academy_data.email, academy_data.name || ' Admin', 'academy', 'active', 'verified', academy_data.country, academy_data.city, NOW(), NOW())
    RETURNING id INTO profile_id;

    INSERT INTO public.clubs (owner_id, club_name, country, city, league, is_verified, is_public, created_at, updated_at)
    VALUES (profile_id, academy_data.name, academy_data.country, academy_data.city, academy_data.league, true, true, NOW(), NOW());
  END LOOP;
END $$;

-- ─── Verification Summary ─────────────────────────────────────────────────────
SELECT 
  'SEED COMPLETE' AS status,
  (SELECT COUNT(*) FROM auth.users WHERE email LIKE '%@sportbridge.test') AS total_users,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'player') AS players,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'coach') AS coaches,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'agent') AS agents,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'sports_analyst') AS analysts,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'academy') AS academies;
