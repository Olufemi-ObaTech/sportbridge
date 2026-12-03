import { createClient } from '@supabase/supabase-js'

// SportBridge production Supabase project: qnueqhlxmtkvecppygrk
// These values are safe to include in frontend code (anon/public key only)
const SUPABASE_URL      = 'https://qnueqhlxmtkvecppygrk.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFudWVxaGx4bXRrdmVjcHB5Z3JrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2NTgwNjcsImV4cCI6MjExMDIzNDA2N30.zH5_vV2buGNILYyg6Regk8eLo60-cIV66SdvCD6x9to'

// Use env vars if they point to the correct project, otherwise use hardcoded values
const envUrl = import.meta.env.VITE_SUPABASE_URL
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabaseUrl     = (envUrl && envUrl.includes('qnueqhlxmtkvecppygrk')) ? envUrl : SUPABASE_URL
const supabaseAnonKey = (envUrl && envUrl.includes('qnueqhlxmtkvecppygrk')) ? envKey : SUPABASE_ANON_KEY

// Debug: log which Supabase we're using (remove after fixing)
console.log('[Supabase] URL:', supabaseUrl)
console.log('[Supabase] Key prefix:', supabaseAnonKey.substring(0, 30) + '...')

export const hasSupabaseConfig = true
export const supabase = createClient(supabaseUrl, supabaseAnonKey)
