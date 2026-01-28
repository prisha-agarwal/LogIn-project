import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'

function ResetPassword() {
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [hasSession, setHasSession] = useState(true)
  const navigate = useNavigate()
  const isButtonActive = Boolean(password.trim() && !loading)

  useEffect(() => {
    let isMounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setHasSession(Boolean(data.session))
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!password.trim()) {
      window.alert('Please enter a new password.')
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)

    if (error) {
      window.alert(error.message)
      return
    }

    window.alert('Password updated. Please log in.')
    navigate('/login')
  }

  return (
    <div className="page login-page">
      <div className="card login-card">
        <h1 className="login-title">Set a new password</h1>

        {!hasSession ? (
          <div className="signup-block">
            <p>That reset link is invalid or expired.</p>
            <Link className="outline" to="/forgot-password">
              Request a new link
            </Link>
          </div>
        ) : (
          <form className="form" onSubmit={handleSubmit}>
            <label htmlFor="newPassword">New password</label>
            <input
              id="newPassword"
              name="newPassword"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />

            <button
              className={`primary ${isButtonActive ? 'primary-enabled' : ''}`}
              type="submit"
              disabled={!password.trim() || loading}
              aria-disabled={!password.trim() || loading}
            >
              Update password
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default ResetPassword
