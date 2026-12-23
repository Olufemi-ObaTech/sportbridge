import { createClient } from '@supabase/supabase-js'

// SportBridge production Supabase project: qnueqhlxmtkvecppygrk
const SUPABASE_URL      = 'https://qnueqhlxmtkvecppygrk.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFudWVxaGx4bXRrdmVjcHB5Z3JrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2NTgwNjcsImV4cCI6MjExMDIzNDA2N30.zH5_vV2buGNILYyg6Regk8eLo60-cIV66SdvCD6x9to'

const envUrl = import.meta.env.VITE_SUPABASE_URL
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabaseUrl     = (envUrl && envUrl.includes('qnueqhlxmtkvecppygrk')) ? envUrl : SUPABASE_URL
const supabaseAnonKey = (envUrl && envUrl.includes('qnueqhlxmtkvecppygrk')) ? envKey : SUPABASE_ANON_KEY

export const hasSupabaseConfig = true
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true },
  global: { fetch: (url, options = {}) => fetch(url, { ...options, signal: AbortSignal.timeout(15000) }) },
})

// Build a Supabase Storage public URL directly (synchronous, no API call needed).
// bucket defaults to 'public-media'. Returns null if path is empty.
export function getStorageUrl(path, bucket = 'public-media') {
  if (!path) return null
  if (path.startsWith('http')) return path
  const base = 'https://qnueqhlxmtkvecppygrk.supabase.co/storage/v1/object/public'
  return `${base}/${bucket}/${path}`
}
