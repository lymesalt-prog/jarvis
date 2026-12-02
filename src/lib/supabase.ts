import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabasePublishableKey!, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    })
  : null

export type Task = {
  id: string
  user_id: string
  title: string
  due_on: string | null
  is_completed: boolean
  created_at: string
  updated_at: string
}

export type Note = {
  id: string
  user_id: string
  title: string
  body: string
  created_at: string
  updated_at: string
}
