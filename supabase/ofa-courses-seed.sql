-- =============================================================================
-- OFA E-Learning Curriculum — Course Seed for SportBridge
-- Olufunke Football Academy, Ajeromi-Ifelodun, Lagos
-- 8 Courses · 52 Lessons · 18h 40m · December 2026
-- Run in: https://supabase.com/dashboard/project/qnueqhlxmtkvecppygrk/sql/new
-- NOTE: These are inserted as 'approved' (admin-verified curriculum).
--       The admin user (sportbridge.online@gmail.com) is the creator.
-- =============================================================================

DO $$
DECLARE
  admin_id UUID;
BEGIN
  SELECT id INTO admin_id FROM auth.users WHERE email = 'sportbridge.online@gmail.com' LIMIT 1;
  IF admin_id IS NULL THEN
    RAISE EXCEPTION 'Admin user not found. Run FINAL-PRODUCTION-SETUP.sql first.';
  END IF;

  -- Delete existing OFA seeded courses to avoid duplicates on re-run
  DELETE FROM public.courses WHERE created_by = admin_id AND source = 'ofa';

  -- ── Course 1: Football Education ────────────────────────────────────────────
  INSERT INTO public.courses (created_by, title, topic, description, benefits, content, status, language, source, sort_order, created_at)
  VALUES (
    admin_id,
    'Football Education',
    'Football Education',
    'Learn rules, ethics, leadership, and tactical knowledge: the mental and social foundations of a complete footballer.',
    '• Explain the Laws of the Game and apply fair play on and off the pitch
• Read positions and formations, and review your own match footage
• Understand how players develop and how scouts evaluate them',
    'LESSONS (8 · 190 min)
1. The Laws of the Game — 20 min · Beginner · Both
   The 17 Laws are the foundation of every player''s education. Law 1: a pitch of 90-120 m by 45-90 m, centre circle radius 9.15 m.

2. Football Ethics & Fair Play — 15 min · Beginner · Both
   Respect teammates, opponents, referees and coaches. Accept decisions and move on.

3. Understanding Positions & Formations — 25 min · Intermediate · Both
   Formations are the tactical blueprint of a team; knowing them helps you read the game.

4. Video Analysis & Match Intelligence — 30 min · Advanced · Both
   Elite players study the game as much as they practise it. Review your positioning in your own footage.

5. Coaching Principles & Session Planning — 30 min · Intermediate · Coach
   The coaching cycle: Plan, Deliver, Observe, Analyse, Reflect.

6. Player Development Pathways — 20 min · Intermediate · Both
   The Long-Term Athlete Development model, from Active Start (under 6) to elite level.

7. The History of African Football — 25 min · Beginner · Both
   Key milestones, from the first Africa Cup of Nations in 1957 (Sudan, won by Egypt).

8. Scouting, Trials & Getting Noticed — 25 min · Intermediate · Player
   Talent is not enough: how scouts evaluate technical ability and what to do to be ready.

REFLECT & SELF-CHECK
• Which Law of the Game do you understand least, and how will you learn it?
• What does fair play look like in your next match?
• What would a scout notice first about you?

Provider: Olufunke Football Academy, Ajeromi-Ifelodun, Lagos
Curriculum: SportBridge Sport Education · December 2026 · www.sportbridge.online',
    'approved', 'en', 'ofa', 1, NOW()
  );

  -- ── Course 2: Technical Training ────────────────────────────────────────────
  INSERT INTO public.courses (created_by, title, topic, description, benefits, content, status, language, source, sort_order, created_at)
  VALUES (
    admin_id,
    'Technical Training',
    'Technical Training',
    'Master ball control, passing, shooting, and tactical awareness: structured modules for every skill level.',
    '• Improve first touch, passing, finishing and dribbling with structured drills
• Apply pressing, defending and set-piece principles
• Understand conditioning and goalkeeper fundamentals',
    'LESSONS (9 · 230 min)
1. Ball Mastery & First Touch — 20 min · Beginner · Player
   Your first touch sets up everything that follows. Drills such as toe taps, 30 seconds x 3 sets.

2. Passing & Receiving Under Pressure — 25 min · Intermediate · Player
   Types of passes and when to use them, including the short inside-foot pass in tight spaces.

3. Shooting Technique & Finishing — 25 min · Intermediate · Player
   Instep drive for power, inside-foot placement for accuracy. Finishing can be trained.

4. Tactical Awareness & Pressing — 30 min · Advanced · Both
   Modern football is won and lost in transitions. Types of pressing, including the high press.

5. Defending: Principles & Techniques — 25 min · Intermediate · Both
   The 4 principles of defending, starting with delay: do not dive in.

6. Set Pieces: Attacking & Defending — 25 min · Advanced · Both
   Set pieces account for roughly 30% of professional goals. Corners, including the near-post flick-on.

7. Physical Conditioning for Footballers — 25 min · Intermediate · Both
   An outfield player covers 10-13 km per match with 200-300 sprints.

8. Goalkeeper Training & Fundamentals — 30 min · Intermediate · Both
   The modern goalkeeper''s role: last line of defence and the most specialised position.

9. Dribbling, Skill Moves & 1v1 Dominance — 25 min · Intermediate · Player
   Know when to dribble, not just how: dribble when you have space to exploit.

REFLECT & SELF-CHECK
• Which drill will you repeat three times this week?
• Where do you lose the ball under pressure, and why?
• What is your best finishing technique, and when should you choose another?

Provider: Olufunke Football Academy · December 2026',
    'approved', 'en', 'ofa', 2, NOW()
  );

  -- ── Course 3: Sports Psychology ─────────────────────────────────────────────
  INSERT INTO public.courses (created_by, title, topic, description, benefits, content, status, language, source, sort_order, created_at)
  VALUES (
    admin_id,
    'Sports Psychology',
    'Sports Psychology',
    'Build mental resilience, focus, and emotional intelligence for peak performance on and off the pitch.',
    '• Develop a growth mindset and a reliable pre-match routine
• Stay focused under pressure and recover from setbacks
• Use visualisation and handle rejection constructively',
    'LESSONS (7 · 125 min)
1. The Winning Mindset — 20 min · Beginner · Both
   Growth mindset versus fixed mindset: ability can be developed through dedication.

2. Focus, Concentration & Pressure — 20 min · Intermediate · Both
   Elite performance needs full focus on the present moment. Build a pre-performance routine.

3. Resilience & Bouncing Back — 15 min · Intermediate · Both
   Resilience is getting up every time you fall. Real stories of players who came back.

4. Team Dynamics & Leadership — 20 min · Intermediate · Both
   Great teams have psychological safety, clear roles, shared goals, trust and accountability.

5. Pre-Match Preparation & Routine — 15 min · Beginner · Both
   How you prepare in the hours before a match decides how you perform: sleep, food, visualise.

6. Visualisation & Mental Rehearsal — 15 min · Intermediate · Both
   A vividly imagined experience trains the mind. A step-by-step method to visualise well.

7. Dealing with Rejection & Career Setbacks — 20 min · Intermediate · Both
   Rejection is information about one club''s needs at one moment, not a verdict on your ability.

REFLECT & SELF-CHECK
• What is your pre-match routine, and does it help?
• Describe a setback. What did it teach you?
• How do you contribute to trust in your team?

Provider: Olufunke Football Academy · December 2026',
    'approved', 'en', 'ofa', 3, NOW()
  );

  -- ── Course 4: Health Education ───────────────────────────────────────────────
  INSERT INTO public.courses (created_by, title, topic, description, benefits, content, status, language, source, sort_order, created_at)
  VALUES (
    admin_id,
    'Health Education',
    'Health Education',
    'Nutrition, mental health, injury prevention, and wellbeing: fuel your body and protect your career.',
    '• Fuel training and matches with the right foods
• Prevent common injuries and recover well
• Know the warning signs for mental health, the anti-doping rules and basic first aid',
    'LESSONS (7 · 145 min)
1. Nutrition for Footballers — 20 min · Beginner · Both
   Carbohydrates are your primary fuel: rice, pasta, yam, sweet potato, oats, 2-3 hours before training or a match.

2. Injury Prevention & Recovery — 25 min · Intermediate · Both
   Most injuries can be prevented. Ankle sprains, hamstring strains, knee ligament injuries, groin strains, shin splints.

3. Mental Health & Wellbeing — 20 min · Beginner · Both
   Mental health is as important as physical health. Learn the warning signs, such as persistent low mood.

4. Sleep, Recovery & Performance — 15 min · Beginner · Both
   Sleep is the most powerful recovery tool. Ages 13-17 need 9-10 hours per night.

5. Substance Awareness & Anti-Doping — 20 min · Intermediate · Both
   FIFA and WADA prohibit performance-enhancing substances. Bans run from 2 years to life.

6. First Aid & Emergency Response in Football — 25 min · Intermediate · Both
   The chain of survival for cardiac arrest. First step: call for help (112 in Nigeria).

7. The Player''s Body: Puberty, Growth & Development — 20 min · Beginner · Player
   Ages 11-17 bring the biggest physical changes of life. Understand them to train smarter.

REFLECT & SELF-CHECK
• What do you eat 2-3 hours before training?
• How many hours do you sleep on a normal night?
• Who would you ask for help if your mental health was struggling?

Provider: Olufunke Football Academy · December 2026',
    'approved', 'en', 'ofa', 4, NOW()
  );

  -- ── Course 5: Environmental Initiatives ─────────────────────────────────────
  INSERT INTO public.courses (created_by, title, topic, description, benefits, content, status, language, source, sort_order, created_at)
  VALUES (
    admin_id,
    'Environmental Initiatives',
    'Environmental Initiatives',
    'Sustainability, stewardship of playing fields, and respect for the game''s natural environment.',
    '• Understand why sustainability matters in grassroots football
• Reduce waste and carbon footprint at venues
• Look after pitches, water and the social environment of the game',
    'LESSONS (6 · 105 min)
1. Why Sustainability Matters in Grassroots Football — 15 min · Beginner · Both
   Many Lagos community pitches suffer from poor drainage, erosion and litter. Clubs and players can help.

2. Respect for Opponents, Officials & the Game — 15 min · Beginner · Both
   Your opponent is your partner in the game. Compete hard, compete fairly.

3. Green Football: Reducing Our Carbon Footprint — 20 min · Intermediate · Both
   What players can do, for example sharing transport to training and matches.

4. Waste Management at Football Venues — 15 min · Beginner · Both
   The 3 Rs: reduce, reuse, recycle. Bring a reusable bottle; use digital flyers.

5. Climate Change & Its Impact on Football — 20 min · Intermediate · Both
   Extreme heat (the 2022 World Cup moved to November) and flooding on community pitches.

6. Water, Pitches & Facility Stewardship — 20 min · Beginner · Both
   The pitch is a shared resource. Good pitches significantly reduce injury rates.

REFLECT & SELF-CHECK
• What is one waste habit at your pitch you could change?
• How can your team share transport to matches?
• Why does pitch quality affect injuries?

Provider: Olufunke Football Academy · December 2026',
    'approved', 'en', 'ofa', 5, NOW()
  );

  -- ── Course 6: Community Engagement ──────────────────────────────────────────
  INSERT INTO public.courses (created_by, title, topic, description, benefits, content, status, language, source, sort_order, created_at)
  VALUES (
    admin_id,
    'Community Engagement',
    'Community Engagement',
    'Volunteering, mentorship, and outreach programmes that use football as a force for community change.',
    '• See how football can change a community
• Mentor younger players and promote education
• Build a responsible personal brand and life skills',
    'LESSONS (6 · 120 min)
1. Football as a Tool for Community Change — 15 min · Beginner · Both
   OFA''s mission in Ajeromi-Ifelodun: keep young people off the streets and build discipline and pathways.

2. Volunteering & Mentorship in Football — 20 min · Beginner · Both
   Giving back develops leadership, communication and empathy. Lead by example.

3. Inclusivity & Outreach in Grassroots Football — 20 min · Intermediate · Both
   Football belongs to everyone. Identify the barriers to participation, such as cost of kit or transport.

4. Using Football to Promote Education — 20 min · Intermediate · Both
   Football and education are complementary. OFA players must stay in school or vocational training.

5. Social Media, Personal Brand & Responsibility — 20 min · Intermediate · Both
   Your online presence can open doors or close them. What to avoid posting.

6. Life Skills Through Football — 25 min · Beginner · Both
   Five life skills football builds, starting with decision-making under pressure.

REFLECT & SELF-CHECK
• Who could you mentor this season?
• Who is excluded from football in your area, and why?
• What does your online profile say about you?

Provider: Olufunke Football Academy · December 2026',
    'approved', 'en', 'ofa', 6, NOW()
  );

  -- ── Course 7: Football Tactics & Game Intelligence ───────────────────────────
  INSERT INTO public.courses (created_by, title, topic, description, benefits, content, status, language, source, sort_order, created_at)
  VALUES (
    admin_id,
    'Football Tactics & Game Intelligence',
    'Football Tactics',
    'Understand how the modern game is structured, read the pitch like a professional, and make smarter decisions.',
    '• Use spatial awareness and positioning to be in the right place
• Apply attacking principles and defensive shape
• Design counter-attacks and a simple set-piece system',
    'LESSONS (5 · 115 min)
1. Spatial Awareness & Positioning — 25 min · Intermediate · Both
   Position yourself in relation to the ball, teammates, opponents and the goal.

2. Attacking Principles: Creating & Using Space — 25 min · Intermediate · Both
   The 4 principles of attacking play, starting with penetration.

3. Defensive Organisation: Shape, Compactness & Pressing Traps — 25 min · Advanced · Both
   Stay compact horizontally and vertically. Defend smarter, not just harder.

4. Counter-Attacking Football — 20 min · Advanced · Both
   The most decisive and most underused weapon in grassroots football. Know the conditions for success.

5. Set-Piece Design: Creating a Set-Piece System — 20 min · Advanced · Both
   Set pieces matter even more at grassroots level, where defensive organisation is weaker.

REFLECT & SELF-CHECK
• Where should you stand when your team loses the ball?
• What triggers a good counter-attack?
• Which set piece could your team practise this week?

Provider: Olufunke Football Academy · December 2026',
    'approved', 'en', 'ofa', 7, NOW()
  );

  -- ── Course 8: Career & Life After Football ───────────────────────────────────
  INSERT INTO public.courses (created_by, title, topic, description, benefits, content, status, language, source, sort_order, created_at)
  VALUES (
    admin_id,
    'Career & Life After Football',
    'Career Planning',
    'Prepare for professional football and life beyond it: financial literacy, career planning, and entrepreneurship.',
    '• Understand income versus wealth and manage money wisely
• Know the pathways into professional football
• Plan a dual career and explore roles beyond playing',
    'LESSONS (4 · 90 min)
1. Financial Literacy for Young Athletes — 25 min · Intermediate · Both
   Income is what you earn; wealth is what you keep and grow. Most footballers who struggle were never taught to manage money.

2. Pathways into Professional Football — 20 min · Intermediate · Player
   Routes into the pro game, such as the NPFL academy pathway: watch annual trial announcements.

3. Careers in Football Beyond Playing — 25 min · Beginner · Both
   Coaching (UEFA/CAF licences) and many other direct football roles.

4. The Dual Career: Balancing Football and Education — 20 min · Beginner · Both
   Less than 1% of youth academy players reach the professional game. Education is the safest path.

REFLECT & SELF-CHECK
• What is your plan if football does not work out?
• Which non-playing football career interests you?
• How are you balancing school and training?

Provider: Olufunke Football Academy · December 2026',
    'approved', 'en', 'ofa', 8, NOW()
  );

  RAISE NOTICE 'OFA curriculum seeded: 8 courses inserted for admin user %', admin_id;
END $$;

-- ── Add missing columns if not already present ───────────────────────────────
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS source      TEXT DEFAULT 'manual';
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS sort_order  INT  DEFAULT 0;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE public.courses ADD COLUMN IF NOT EXISTS duration_minutes INT;

-- ── Verify ───────────────────────────────────────────────────────────────────
SELECT title, topic, status, sort_order, source
FROM public.courses
WHERE source = 'ofa'
ORDER BY sort_order;
