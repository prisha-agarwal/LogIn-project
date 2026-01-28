import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

const storage = {
  getItem: (key) => {
    if (typeof window === 'undefined') return null
    const remember = window.localStorage.getItem('rememberMe') !== 'false'
    const store = remember ? window.localStorage : window.sessionStorage
    return store.getItem(key)
  },
  setItem: (key, value) => {
    if (typeof window === 'undefined') return
    const remember = window.localStorage.getItem('rememberMe') !== 'false'
    const store = remember ? window.localStorage : window.sessionStorage
    store.setItem(key, value)
  },
  removeItem: (key) => {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(key)
    window.sessionStorage.removeItem(key)
  },
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
})
