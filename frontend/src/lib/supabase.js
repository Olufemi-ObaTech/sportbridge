import { createClient } from '@supabase/supabase-js'

const envUrl = import.meta.env.VITE_SUPABASE_URL
const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const supabaseUrl = typeof envUrl === 'string' ? envUrl.trim().replace(/\/+$/, '') : ''
const supabaseAnonKey = typeof envKey === 'string' ? envKey.trim() : ''

export const hasSupabaseConfig = Boolean(supabaseUrl && supabaseAnonKey)
export const supabase = hasSupabaseConfig ? createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: true, autoRefreshToken: true },
  global: { fetch: (url, options = {}) => fetch(url, { ...options, signal: AbortSignal.timeout(15000) }) },
}) : null

// Build a Supabase Storage public URL directly (synchronous, no API call needed).
// bucket defaults to 'public-media'. Returns null if path is empty.
export function getStorageUrl(path, bucket = 'public-media') {
  if (!path) return null
  if (path.startsWith('http')) return path
  if (!supabaseUrl) return null
  const base = `${supabaseUrl}/storage/v1/object/public`
  return `${base}/${bucket}/${path}`
}
