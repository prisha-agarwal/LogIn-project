import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'

function SignUp() {
  const [isHidden, setIsHidden] = useState(true)
  const [sessionEmail, setSessionEmail] = useState('')
  const [formValues, setFormValues] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const isFormReady = Boolean(
    formValues.name.trim() && formValues.email.trim() && formValues.password.trim(),
  )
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
      window.alert('Please fill in all fields.')
      return
    }

    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email: formValues.email,
      password: formValues.password,
      options: {
        data: {
          full_name: formValues.name,
        },
      },
    })
    setLoading(false)

    if (error) {
      const message = error.message.toLowerCase()
      if (message.includes('already') || message.includes('registered') || message.includes('exists')) {
        window.alert('This email address already has an account. Please log in.')
        navigate('/login')
        return
      }
      window.alert(error.message)
      return
    }

    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      window.alert('This email address already has an account. Please log in.')
      navigate('/login')
      return
    }

    if (data?.session) {
      navigate('/home')
      return
    }

    window.alert('Check your email to confirm your account.')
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
    <div className="page">
      <div className="dot" aria-hidden="true" />
      <main className="card">
        <h1>Create an account</h1>
        <p className="subhead">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
        {sessionEmail ? (
          <div className="session">
            <span>Logged in as {sessionEmail}</span>
            <button type="button" className="logout" onClick={handleSignOut}>
              Log out
            </button>
          </div>
        ) : null}

        <form className="form" onSubmit={handleSubmit}>
          <label htmlFor="name">What should we call you?</label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Enter your profile name"
            value={formValues.name}
            onChange={handleChange}
          />

          <label htmlFor="email">What's your email?</label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="Enter your email address"
            value={formValues.email}
            onChange={handleChange}
          />

          <div className="password-row">
            <label htmlFor="password">Create a password</label>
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
            id="password"
            name="password"
            type={isHidden ? 'password' : 'text'}
            placeholder="Enter your password"
            value={formValues.password}
            onChange={handleChange}
          />
          <div className="helper">
            Use 8 or more characters with a mix of letters, numbers &amp; symbols
          </div>

          <div className="terms">
            By creating an account, you agree to the <a href="#">Terms of use</a> and{' '}
            <a href="#">Privacy Policy</a>.
          </div>

          <button
            className={`primary ${isButtonActive ? 'primary-enabled' : ''}`}
            type="submit"
            disabled={!isFormReady || loading}
            aria-disabled={!isFormReady || loading}
          >
            Create an account
          </button>
        </form>

        <div className="or">OR Continue with</div>
        <div className="social">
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
            Facebook
          </button>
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
            Google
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
            Apple
          </button>
        </div>
      </main>
    </div>
  )
}

export default SignUp
