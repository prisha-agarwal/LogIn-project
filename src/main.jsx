import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { supabase } from './lib/supabaseClient.js'

if (typeof window !== 'undefined' && window.localStorage.getItem('rememberMe') === 'false') {
  supabase.auth.signOut()
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
