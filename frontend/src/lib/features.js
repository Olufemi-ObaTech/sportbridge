/**
 * SportBridge feature flags.
 * Change BASKETBALL_ENABLED to true when basketball goes live.
 * All basketball-gated UI checks this file — no other code to touch.
 */

export const BASKETBALL_ENABLED = false
export const PAYMENTS_ENABLED = false
export const MAX_PLAYER_TRAINING_MINUTES = 30

// ─── Football positions (expanded full list) ──────────────────────────────────
export const FOOTBALL_POSITIONS = [
  // Goalkeepers
  'Goalkeeper',
  // Defenders
  'Right Back',
  'Left Back',
  'Right Wing Back',
  'Left Wing Back',
  'Centre Back',
  'Sweeper',
  'Ball-Playing Centre Back',
  'Libero',
  // Midfielders
  'Defensive Mid',
  'Central Mid',
  'Box-to-Box Mid',
  'Attacking Mid',
  'Deep-Lying Playmaker',
  'Advanced Playmaker',
  // Wingers
  'Right Wing',
  'Left Wing',
  'Inverted Right Winger',
  'Inverted Left Winger',
  // Forwards
  'Second Striker',
  'Striker',
  'Centre Forward',
  'False 9',
  'Target Man',
  'Poacher',
]

// ─── Player contract status ───────────────────────────────────────────────────
export const CONTRACT_STATUSES = [
  'Free Agent',
  'Under Contract',
  'Contract Expiring (6 months)',
  'Contract Expiring (1 year)',
  'On Loan',
  'Released',
  'Trial Period',
]

// ─── Player profile specialisation tags ──────────────────────────────────────
export const PLAYER_SPECIALISATIONS = [
  'Pace & Dribbling',
  'Aerial Ability',
  'Set Piece Specialist',
  'Long Range Shooting',
  'Defensive Duels',
  'Pressing & High Press',
  'Box-to-Box Runner',
  'Creative Passing',
  'Leadership / Captain',
  'Technical Dribbler',
  'Two-Footed',
  'Vision & Through Balls',
]

// ─── Analyst specialisation sub-roles ────────────────────────────────────────
export const ANALYST_SPECIALISATIONS = [
  'Performance Analyst',
  'Video Analyst',
  'Data Analyst',
  'Recruitment Analyst',
  'Tactical Analyst',
  'Opposition Analyst',
  'Head of Analysis',
  'Sports Scientist (Analytics)',
  'Biomechanics Analyst',
]

// ─── Agent / Scout types ──────────────────────────────────────────────────────
export const AGENT_TYPES = [
  'Licensed FIFA Agent',
  'Licensed National Agent',
  'Unlicensed Scout',
  'Club Scout',
  'Regional Scout',
  'International Scout',
  'Chief Scout',
  'Agent & Scout',
  'Player Intermediary',
  'Club Intermediary',
]

// ─── Analyst tools / software ────────────────────────────────────────────────
export const ANALYST_TOOLS = [
  'Wyscout', 'InStat', 'StatsBomb IQ', 'Opta', 'Hudl Sportscode',
  'Python', 'R', 'Tableau', 'PowerBI', 'SciSports',
  'Tracab', 'Metrica Sports', 'Nacsport', 'LongoMatch',
]

export const BASKETBALL_POSITIONS = [
  'Point Guard',
  'Shooting Guard',
  'Small Forward',
  'Power Forward',
  'Centre',
]

/** Returns positions for the active sport */
export function getPositions(sport = 'football') {
  return sport === 'basketball' ? BASKETBALL_POSITIONS : FOOTBALL_POSITIONS
}

// ─── Age groups ───────────────────────────────────────────────────────────────
export const AGE_GROUPS = ['U13', 'U15', 'U17', 'U20', 'U23', 'Senior']

// ─── International currencies ─────────────────────────────────────────────────
// Used in TryoutForm, JobPostForm, Dashboard salary fields everywhere
export const CURRENCIES = [
  // Africa
  { code: 'NGN', symbol: '₦',  name: 'Nigerian Naira'       },
  { code: 'GHS', symbol: 'GH₵',name: 'Ghanaian Cedi'        },
  { code: 'KES', symbol: 'KSh',name: 'Kenyan Shilling'      },
  { code: 'ZAR', symbol: 'R',  name: 'South African Rand'   },
  { code: 'EGP', symbol: 'E£', name: 'Egyptian Pound'       },
  { code: 'ETB', symbol: 'Br', name: 'Ethiopian Birr'       },
  { code: 'UGX', symbol: 'USh',name: 'Ugandan Shilling'     },
  { code: 'TZS', symbol: 'TSh',name: 'Tanzanian Shilling'   },
  { code: 'RWF', symbol: 'RF', name: 'Rwandan Franc'        },
  { code: 'XOF', symbol: 'CFA',name: 'West African CFA Franc'},
  { code: 'MAD', symbol: 'DH', name: 'Moroccan Dirham'      },
  { code: 'DZD', symbol: 'DA', name: 'Algerian Dinar'       },
  { code: 'TND', symbol: 'DT', name: 'Tunisian Dinar'       },
  { code: 'ZMW', symbol: 'ZK', name: 'Zambian Kwacha'       },
  { code: 'XAF', symbol: 'FCFA',name: 'Central African CFA Franc'},
  // Middle East
  { code: 'QAR', symbol: 'QR', name: 'Qatari Riyal'         },
  { code: 'SAR', symbol: 'SAR',name: 'Saudi Riyal'          },
  { code: 'AED', symbol: 'AED',name: 'UAE Dirham'           },
  { code: 'KWD', symbol: 'KD', name: 'Kuwaiti Dinar'        },
  { code: 'BHD', symbol: 'BD', name: 'Bahraini Dinar'       },
  { code: 'JOD', symbol: 'JD', name: 'Jordanian Dinar'      },
  // Europe
  { code: 'EUR', symbol: '€',  name: 'Euro'                 },
  { code: 'GBP', symbol: '£',  name: 'British Pound'        },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc'          },
  { code: 'SEK', symbol: 'kr', name: 'Swedish Krona'        },
  { code: 'NOK', symbol: 'kr', name: 'Norwegian Krone'      },
  { code: 'DKK', symbol: 'kr', name: 'Danish Krone'         },
  { code: 'PLN', symbol: 'zł', name: 'Polish Zloty'         },
  { code: 'TRY', symbol: '₺',  name: 'Turkish Lira'         },
  // Americas
  { code: 'USD', symbol: '$',  name: 'US Dollar'            },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real'       },
  { code: 'ARS', symbol: '$',  name: 'Argentine Peso'       },
  { code: 'COP', symbol: '$',  name: 'Colombian Peso'       },
  { code: 'MXN', symbol: '$',  name: 'Mexican Peso'         },
  { code: 'CAD', symbol: 'CA$',name: 'Canadian Dollar'      },
  // Asia & Oceania
  { code: 'JPY', symbol: '¥',  name: 'Japanese Yen'         },
  { code: 'KRW', symbol: '₩',  name: 'South Korean Won'     },
  { code: 'CNY', symbol: '¥',  name: 'Chinese Yuan'         },
  { code: 'INR', symbol: '₹',  name: 'Indian Rupee'         },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar'    },
  { code: 'NZD', symbol: 'NZ$',name: 'New Zealand Dollar'   },
]

/** Get currency symbol from code */
export function getCurrencySymbol(code) {
  return CURRENCIES.find(c => c.code === (code ?? '').toUpperCase())?.symbol ?? code ?? '$'
}

/** Format a money amount with its currency symbol */
export function formatMoney(amount, currencyCode = 'USD') {
  if (!amount || isNaN(amount)) return ''
  const sym = getCurrencySymbol(currencyCode)
  return `${sym}${Number(amount).toLocaleString()}`
}

// ─── International countries & cities grouped by region ───────────────────────
export const LOCATION_REGIONS = [
  {
    name: 'Africa',
    countries: [
      'Algeria', 'Angola', 'Benin', 'Botswana', 'Burkina Faso', 'Burundi',
      'Cabo Verde', 'Cameroon', 'Central African Republic', 'Chad', 'Comoros',
      'Congo (Republic)', 'Côte d’Ivoire', 'Democratic Republic of the Congo',
      'Djibouti', 'Egypt', 'Equatorial Guinea', 'Eritrea', 'Eswatini', 'Ethiopia',
      'Gabon', 'Gambia', 'Ghana', 'Guinea', 'Guinea-Bissau', 'Kenya', 'Lesotho',
      'Liberia', 'Libya', 'Madagascar', 'Malawi', 'Mali', 'Mauritania',
      'Mauritius', 'Morocco', 'Mozambique', 'Namibia', 'Niger', 'Nigeria',
      'Rwanda', 'São Tomé and Príncipe', 'Senegal', 'Seychelles', 'Sierra Leone',
      'Somalia', 'South Africa', 'South Sudan', 'Sudan', 'Tanzania', 'Togo',
      'Tunisia', 'Uganda', 'Zambia', 'Zimbabwe',
      // Keep legacy values used by existing profiles and academy records.
      "Côte d'Ivoire", "Cote d'Ivoire", 'Ivory Coast', 'Congo DR',
    ],
    cities: [
      'Abidjan', 'Abuja', 'Accra', 'Addis Ababa', 'Abeokuta', 'Akure', 'Algiers',
      'Alexandria', 'Asaba', 'Bamako', 'Bauchi', 'Benin City', 'Bouaké',
      'Cape Town', 'Casablanca', 'Cairo', 'Calabar', 'Conakry', 'Cotonou',
      'Dar es Salaam', 'Dakar', 'Douala', 'Durban', 'Enugu', 'Freetown', 'Giza',
      'Gaborone', 'Gombe', 'Harare', 'Ibadan', 'Ilorin', 'Johannesburg', 'Kano',
      'Kaduna', 'Kampala', 'Kigali', 'Kinshasa', 'Lagos', 'Libreville', 'Lomé',
      'Lubumbashi', 'Lusaka', 'Maiduguri', 'Maputo', 'Marrakech', 'Mombasa',
      'Monrovia', 'Nairobi', 'Niamey', 'Onitsha', 'Owerri', 'Port Harcourt',
      'Pretoria', 'Rabat', 'Tamale', 'Tunis', 'Uyo', 'Warri', 'Yaoundé',
      'Zanzibar', 'Ziguinchor',
    ],
  },
  {
    name: 'Middle East',
    countries: [
      'Bahrain', 'Cyprus', 'Iran', 'Iraq', 'Israel', 'Jordan', 'Kuwait', 'Lebanon',
      'Oman', 'Palestine', 'Qatar', 'Saudi Arabia', 'Syria', 'Turkey',
      'United Arab Emirates', 'UAE', 'Yemen',
    ],
    cities: [
      'Abu Dhabi', 'Amman', 'Baghdad', 'Beirut', 'Doha', 'Dubai', 'Istanbul',
      'Jeddah', 'Jerusalem', 'Kuwait City', 'Manama', 'Muscat', 'Riyadh',
      'Tel Aviv', 'Ankara',
    ],
  },
  {
    name: 'Europe',
    countries: [
      'Albania', 'Andorra', 'Austria', 'Belarus', 'Belgium', 'Bosnia and Herzegovina',
      'Bulgaria', 'Croatia', 'Czechia', 'Denmark', 'Estonia', 'Finland', 'France',
      'Germany', 'Greece', 'Hungary', 'Iceland', 'Ireland', 'Italy', 'Kosovo',
      'Latvia', 'Liechtenstein', 'Lithuania', 'Luxembourg', 'Malta', 'Moldova',
      'Monaco', 'Montenegro', 'Netherlands', 'North Macedonia', 'Norway', 'Poland',
      'Portugal', 'Romania', 'Russia', 'San Marino', 'Serbia', 'Slovakia',
      'Slovenia', 'Spain', 'Sweden', 'Switzerland', 'Ukraine', 'United Kingdom',
      'Vatican City',
      // Retain these established values for existing user profiles.
      'England', 'Scotland', 'Wales', 'Northern Ireland',
      'Czech Republic',
    ],
    cities: [
      'Amsterdam', 'Antwerp', 'Athens', 'Barcelona', 'Belgrade', 'Berlin',
      'Birmingham', 'Brussels', 'Bucharest', 'Budapest', 'Cardiff', 'Copenhagen',
      'Dortmund', 'Dublin', 'Edinburgh', 'Frankfurt', 'Geneva', 'Glasgow',
      'Hamburg', 'Helsinki', 'Kyiv', 'Kraków', 'Leeds', 'Lisbon', 'Liverpool',
      'London', 'Lyon', 'Madrid', 'Manchester', 'Marseille', 'Milan', 'Munich',
      'Naples', 'Oslo', 'Paris', 'Porto', 'Prague', 'Rome', 'Rotterdam',
      'Seville', 'Stockholm', 'Turin', 'Valencia', 'Vienna', 'Warsaw', 'Zagreb',
      'Zurich',
    ],
  },
  {
    name: 'North America',
    countries: ['Canada', 'Mexico', 'United States', 'USA'],
    cities: [
      'Atlanta', 'Chicago', 'Dallas', 'Houston', 'Los Angeles', 'Mexico City',
      'Miami', 'Montreal', 'New York', 'San Francisco', 'Toronto', 'Vancouver',
      'Washington, D.C.', 'Guadalajara', 'Monterrey',
    ],
  },
  {
    name: 'Central America & Caribbean',
    countries: [
      'Antigua and Barbuda', 'Bahamas', 'Barbados', 'Belize', 'Costa Rica', 'Cuba',
      'Dominica', 'Dominican Republic', 'El Salvador', 'Grenada', 'Guatemala',
      'Haiti', 'Honduras', 'Jamaica', 'Nicaragua', 'Panama', 'Saint Kitts and Nevis',
      'Saint Lucia', 'Saint Vincent and the Grenadines', 'Trinidad and Tobago',
    ],
    cities: [
      'Bridgetown', 'Guatemala City', 'Havana', 'Kingston', 'Managua', 'Panama City',
      'Port of Spain', 'San José', 'San Salvador', 'Santo Domingo', 'Tegucigalpa',
    ],
  },
  {
    name: 'South America',
    countries: [
      'Argentina', 'Bolivia', 'Brazil', 'Chile', 'Colombia', 'Ecuador', 'Guyana',
      'Paraguay', 'Peru', 'Suriname', 'Uruguay', 'Venezuela',
    ],
    cities: [
      'Asunción', 'Belo Horizonte', 'Bogotá', 'Buenos Aires', 'Caracas', 'Córdoba',
      'Lima', 'Medellín', 'Montevideo', 'Quito', 'Rio de Janeiro', 'Santiago',
      'São Paulo',
    ],
  },
  {
    name: 'Asia',
    countries: [
      'Afghanistan', 'Armenia', 'Azerbaijan', 'Bangladesh', 'Bhutan', 'Brunei',
      'Cambodia', 'China', 'Georgia', 'India', 'Indonesia', 'Japan', 'Kazakhstan',
      'Kyrgyzstan', 'Laos', 'Malaysia', 'Maldives', 'Mongolia', 'Myanmar', 'Nepal',
      'North Korea', 'Pakistan', 'Philippines', 'Singapore', 'South Korea',
      'Sri Lanka', 'Taiwan', 'Tajikistan', 'Thailand', 'Timor-Leste', 'Turkmenistan',
      'Uzbekistan', 'Vietnam',
    ],
    cities: [
      'Bangkok', 'Beijing', 'Busan', 'Delhi', 'Hanoi', 'Ho Chi Minh City',
      'Hong Kong', 'Jakarta', 'Karachi', 'Kuala Lumpur', 'Manila', 'Mumbai',
      'Osaka', 'Seoul', 'Shanghai', 'Singapore', 'Taipei', 'Tokyo',
    ],
  },
  {
    name: 'Oceania',
    countries: [
      'Australia', 'Fiji', 'Kiribati', 'Marshall Islands', 'Micronesia', 'Nauru',
      'New Zealand', 'Palau', 'Papua New Guinea', 'Samoa', 'Solomon Islands',
      'Tonga', 'Tuvalu', 'Vanuatu',
    ],
    cities: [
      'Auckland', 'Brisbane', 'Canberra', 'Melbourne', 'Perth', 'Port Moresby',
      'Suva', 'Sydney', 'Wellington',
    ],
  },
]

export const COUNTRY_GROUPS = LOCATION_REGIONS.map(({ name, countries }) => ({
  name,
  options: countries,
}))

export const CITY_GROUPS = [
  ...LOCATION_REGIONS.map(({ name, cities }) => ({ name, options: cities })),
  { name: 'Other', options: ['Other'] },
]

export const COUNTRIES = [
  ...new Set([...LOCATION_REGIONS.flatMap(({ countries }) => countries), 'Other']),
]

// Keep the original city strings as stored values for existing profiles/listings.
export const REGIONS = [
  ...new Set(CITY_GROUPS.flatMap(({ options }) => options)),
]

// ─── Staff / coaching roles ───────────────────────────────────────────────────
export const STAFF_ROLES = [
  // ── Head positions
  'Head Coach',
  'First Team Manager',
  'Caretaker Manager',
  'Interim Manager',
  'Player-Manager',
  'Under-23 Manager',
  'Under-18 Manager',

  // ── Coaching staff
  'Assistant Head Coach',
  'Assistant Coach',
  'Goalkeeping Coach',
  'Set-Piece Coach',
  'Fitness Coach',
  'Strength & Conditioning Coach',
  'Sports Scientist',
  'Physio / Sports Therapist',
  'Team Doctor',
  'Nutritionist',
  'Sport Psychologist',

  // ── Management & leadership
  'Sporting Director',
  'Technical Director',
  'Director of Football',
  'Academy Director',
  'Head of Recruitment',
  'Head of Player Development',
  'Head of Analysis',
  'Chief Executive Officer (CEO)',
  'General Manager',
  'Club Secretary',
  'Operations Manager',

  // ── Scouting & analysis
  'Scout',
  'Chief Scout',
  'Regional Scout',
  'International Scout',
  'Performance Analyst',
  'Video Analyst',
  'Data Analyst',
  'Opposition Analyst',
  'Recruitment Analyst',
  'Tactical Analyst',
  'Head of Data Science',

  // ── Development & other
  'Reserve Team Coach',
  'U23 / U21 Coach',
  'U18 Coach',
  'U16 Coach',
  'U14 Coach',
  'Youth Academy Coach',
  'Elite Development Coach',
  'Loan Manager',
  'Player Liaison',
  'Community Coach',
  "Women's Team Coach",
  'Futsal Coach',
]

// ─── Coaching licence levels ──────────────────────────────────────────────────
export const COACHING_LICENCES = [
  'UEFA Pro Licence',
  'UEFA A Licence',
  'UEFA B Licence',
  'UEFA C Licence',
  'CAF Pro Licence',
  'CAF A Licence',
  'CAF B Licence',
  'FIFA Coaching Diploma',
  'FA Level 4 (Pro)',
  'FA Level 3',
  'FA Level 2',
  'FA Level 1',
  'Turkish FA Pro Licence',
  'CBF Pro Licence (Brazil)',
  'DFB Fussballlehrer (Germany)',
  "FFF Diplôme d'Entraîneur Pro (France)",
  'RFEF Nivel III (Spain)',
  'NFF Coaching Licence (Nigeria)',
  'GFA Coaching Licence (Ghana)',
  'NSCA-CSCS (S&C)',
  'UEFA Fitness Certificate',
  'UEFA Analysis Certificate',
  'Wyscout Certified',
  'StatsBomb IQ Certified',
]

// ─── Tryout fee watchdog ──────────────────────────────────────────────────────
export const FRAUD_KEYWORDS = [
  'guaranteed selection',
  'guaranteed trial',
  '100% selection',
  '100% guaranteed',
  'pay before trial',
  'pay to be selected',
  'must pay',
  'payment required',
  'pay to play',
  'pay for trial',
  'registration fee',
  'sign-up fee',
  'joining fee',
  'compulsory payment',
  'mandatory payment',
  'we guarantee',
  'secure your spot',
]

/**
 * Fee thresholds per currency. Any fee above these amounts automatically sets
 * is_fee_flagged=true and status='pending_approval'.
 */
export const FEE_FLAG_THRESHOLDS = {
  USD: 5000,
  EUR: 5000,
  GBP: 5000,
  NGN: 5_000_000,
  GHS: 75_000,
  KES: 650_000,   // ~5,000 USD
  ZAR: 95_000,    // ~5,000 USD
  ETB: 280_000,   // ~5,000 USD
  UGX: 18_500_000,// ~5,000 USD
  TZS: 13_000_000,// ~5,000 USD
  RWF: 7_000_000, // ~5,000 USD
  MAD: 50_000,    // ~5,000 USD
  DZD: 650_000,   // ~5,000 USD
  TND: 15_000,    // ~5,000 USD
  ZMW: 130_000,   // ~5,000 USD
  XAF: 3_000_000, // ~5,000 USD
  SAR: 18_750,    // ~5,000 USD
  AED: 18_350,    // ~5,000 USD
  QAR: 18_200,    // ~5,000 USD
  KWD: 1_500,     // ~5,000 USD
  BHD: 1_900,     // ~5,000 USD
  CHF: 4_500,     // ~5,000 USD
  SEK: 55_000,    // ~5,000 USD
  NOK: 55_000,    // ~5,000 USD
  DKK: 35_000,    // ~5,000 USD
  PLN: 20_000,    // ~5,000 USD
  EGP: 240_000,   // ~5,000 USD
  BRL: 25_000,    // ~5,000 USD
  ARS: 5_000_000, // ~5,000 USD; volatile exchange rate
  COP: 20_000_000,// ~5,000 USD
  MXN: 100_000,   // ~5,000 USD
  CAD: 7_000,     // ~5,000 USD
  INR: 415_000,   // ~5,000 USD
  JPY: 750_000,   // ~5,000 USD
  KRW: 7_000_000, // ~5,000 USD
  CNY: 35_000,    // ~5,000 USD
  AUD: 8_000,     // ~5,000 USD
  NZD: 8_500,     // ~5,000 USD
  TRY: 160_000,   // ~5,000 USD
  XOF: 3_000_000, // ~5,000 USD
}

/**
 * Returns true if the fee amount for the given currency should be flagged.
 */
export function isFeeAboveThreshold(amount, currency = 'USD') {
  if (!amount || isNaN(amount) || amount <= 0) return false
  const threshold = FEE_FLAG_THRESHOLDS[currency?.toUpperCase()] ?? FEE_FLAG_THRESHOLDS.USD
  return Number(amount) > threshold
}

// ─── Contact-info regex (blocks phone numbers & emails in public fields) ──────
export const PHONE_REGEX = /(\+?234|0)?[789][01]\d{8}/
export const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/

export function containsContactInfo(text) {
  if (!text) return false
  return PHONE_REGEX.test(text) || EMAIL_REGEX.test(text)
}

export function containsFraudKeywords(text) {
  if (!text) return false
  const lower = text.toLowerCase()
  return FRAUD_KEYWORDS.some((kw) => lower.includes(kw))
}
