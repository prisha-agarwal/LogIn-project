import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'

function Home() {
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let isMounted = true

    supabase.auth.getUser().then(({ data, error }) => {
      if (!isMounted) return
      if (error || !data?.user) {
        navigate('/login')
        return
      }

      const user = data.user
      const name = user.user_metadata?.full_name || user.user_metadata?.name || ''
      setDisplayName(name)
      setEmail(user.email ?? '')
    })

    return () => {
      isMounted = false
    }
  }, [navigate])

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const errorDescription = params.get('error_description')
    if (!errorDescription) return

    const decoded = decodeURIComponent(errorDescription).toLowerCase()
    if (decoded.includes('already') || decoded.includes('registered') || decoded.includes('exists')) {
      window.alert('This email address already has an account. Please log in.')
      navigate('/login')
    }
  }, [location.search, navigate])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    navigate('/login')
  }

  return (
    <div className="page profile-page">
      <main className="card profile-card">
        <div className="profile-header">
          <div className="profile-avatar" aria-hidden="true" />
          <div>
            <h1 className="profile-title">Hello {displayName || 'there'}</h1>
            <p className="profile-subhead">{email || 'Signed in user'}</p>
          </div>
        </div>
        <div className="profile-body">
          <p className="profile-text">
            This is your basic profile page. We can add more details here whenever you want.
          </p>
          <button type="button" className="outline" onClick={handleSignOut}>
            Log out
          </button>
        </div>
      </main>
    </div>
  )
}

export default Home
