import { createClient } from '@supabase/supabase-js'

// Fallback hardcoded values ensure the app works even if Vercel env vars are missing
const supabaseUrl     = import.meta.env.VITE_SUPABASE_URL      || 'https://qnueqhlxmtkvecppygrk.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFudWVxaGx4bXRrdmVjcHB5Z3JrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2NTgwNjcsImV4cCI6MjExMDIzNDA2N30.zH5_vV2buGNILYyg6Regk8eLo60-cIV66SdvCD6x9to'

export const hasSupabaseConfig = true
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
