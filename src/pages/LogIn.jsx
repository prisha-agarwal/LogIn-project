import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'

function LogIn() {
  const [isHidden, setIsHidden] = useState(true)
  const [sessionEmail, setSessionEmail] = useState('')
  const [formValues, setFormValues] = useState({
    email: '',
    password: '',
  })
  const [rememberMe, setRememberMe] = useState(() => {
    if (typeof window === 'undefined') return true
    return window.localStorage.getItem('rememberMe') !== 'false'
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const isFormReady = Boolean(formValues.email.trim() && formValues.password.trim())
  const isButtonActive = isFormReady && !loading

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormValues((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!isFormReady) {
      window.alert('Please enter your email and password.')
      return
    }

    setLoading(true)
    window.localStorage.setItem('rememberMe', rememberMe ? 'true' : 'false')
    const { error } = await supabase.auth.signInWithPassword({
      email: formValues.email,
      password: formValues.password,
    })
    setLoading(false)

    if (error) {
      window.alert(error.message)
      return
    }

    navigate('/home')
  }

  const handleOAuth = async (provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/home`,
      },
    })

    if (error) {
      window.alert(error.message)
    }
  }

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      window.alert(error.message)
    }
  }

  useEffect(() => {
    let isMounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setSessionEmail(data.session?.user?.email ?? '')
      }
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (isMounted) {
        setSessionEmail(newSession?.user?.email ?? '')
      }
    })

    return () => {
      isMounted = false
      subscription?.subscription?.unsubscribe?.()
    }
  }, [])

  return (
    <div className="page login-page">
      <div className="card login-card">
        <div className="login-top">
          <span className="login-dot" aria-hidden="true" />
        </div>

        <h1 className="login-title">Log in</h1>
        {sessionEmail ? (
          <div className="session">
            <span>Logged in as {sessionEmail}</span>
            <button type="button" className="logout" onClick={handleSignOut}>
              Log out
            </button>
          </div>
        ) : null}

        <div className="social social-stack">
          <button
            type="button"
            aria-label="Continue with Google"
            onClick={() => handleOAuth('google')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.7 4.7 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"
                fill="#4285F4"
              />
              <path
                d="M12 22c2.7 0 4.9-.9 6.5-2.5l-3.2-2.5c-.9.6-2 1-3.3 1-2.5 0-4.6-1.7-5.3-4H3.4v2.6A10 10 0 0 0 12 22z"
                fill="#34A853"
              />
              <path
                d="M6.7 14c-.2-.6-.4-1.3-.4-2s.1-1.4.3-2V7.4H3.4A10 10 0 0 0 2 12c0 1.6.4 3.2 1.1 4.6L6.7 14z"
                fill="#FBBC05"
              />
              <path
                d="M12 6.1c1.5 0 2.8.5 3.9 1.5l2.6-2.6A9.9 9.9 0 0 0 12 2 10 10 0 0 0 3.4 7.4L6.6 10c.7-2.3 2.8-3.9 5.4-3.9z"
                fill="#EA4335"
              />
            </svg>
            Continue with Google
          </button>
          <button
            type="button"
            aria-label="Continue with Facebook"
            onClick={() => handleOAuth('facebook')}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="#1877F2" />
              <path
                d="M13.2 8.4h2V6h-2c-2 0-3.2 1.3-3.2 3.2V11H8v2.4h2v4.6h2.4v-4.6h2l.4-2.4h-2.4V9.4c0-.6.2-1 .8-1z"
                fill="#ffffff"
              />
            </svg>
            Continue with Facebook
          </button>
          <button type="button" aria-label="Continue with Apple" onClick={() => handleOAuth('apple')}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M16.2 6.3c.9-1.1.8-2.7.8-3.1-1.2.1-2.6.8-3.4 1.9-.8 1-.9 2.6-.8 3.1 1.3.1 2.6-.7 3.4-1.9z"
                fill="#111"
              />
              <path
                d="M20.2 17.5c-.6 1.3-.9 1.9-1.7 3.1-1 1.5-2.4 3.4-4.2 3.4-1.6 0-2-1-4-1s-2.6 1-4.1 1c-1.8 0-3.1-1.7-4.1-3.2C.6 18 .1 14.5 1.8 11.6c1.2-2 3.2-3.2 5.4-3.2 1.7 0 3.1 1.1 4.1 1.1 1 0 2.8-1.4 4.7-1.2.8.1 3 .3 4.4 2.4-3.9 2.1-3.3 7.2 0 8.8z"
                fill="#111"
              />
            </svg>
            Continue with Apple
          </button>
        </div>

        <div className="divider">
          <span>OR</span>
        </div>

        <form className="form" onSubmit={handleSubmit}>
          <label htmlFor="loginEmail">Email address</label>
          <input
            id="loginEmail"
            name="email"
            type="email"
            value={formValues.email}
            onChange={handleChange}
          />

          <div className="password-row">
            <label htmlFor="loginPassword">Password</label>
            <button
              type="button"
              className="toggle"
              aria-label="Toggle password visibility"
              onClick={() => setIsHidden((prev) => !prev)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6" />
                <circle cx="12" cy="12" r="3" />
                <path d="M4 4l16 16" />
              </svg>
              <span>{isHidden ? 'Hide' : 'Show'}</span>
            </button>
          </div>
          <input
            id="loginPassword"
            name="password"
            type={isHidden ? 'password' : 'text'}
            value={formValues.password}
            onChange={handleChange}
          />

          <div className="login-meta">
            <label className="remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => {
                  const nextValue = event.target.checked
                  setRememberMe(nextValue)
                  window.localStorage.setItem('rememberMe', nextValue ? 'true' : 'false')
                }}
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="forgot">
              Forgot your password?
            </Link>
          </div>

          <button
            className={`primary ${isButtonActive ? 'primary-enabled' : ''}`}
            type="submit"
            disabled={!isFormReady || loading}
            aria-disabled={!isFormReady || loading}
          >
            Log in
          </button>
        </form>

        <div className="divider soft" />

        <div className="signup-block">
          <p>Don't have an account?</p>
          <Link className="outline" to="/">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  )
}

export default LogIn
