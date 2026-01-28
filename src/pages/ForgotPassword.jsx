import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const isButtonActive = Boolean(email.trim() && !loading)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!email.trim()) {
      window.alert('Please enter your email address.')
      return
    }

    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)

    if (error) {
      window.alert(error.message)
      return
    }

    window.alert('Password reset email sent. Check your inbox.')
  }

  return (
    <div className="page login-page">
      <div className="card login-card">
        <h1 className="login-title">Reset password</h1>
        <p className="subhead">Enter the email you used to sign up.</p>

        <form className="form" onSubmit={handleSubmit}>
          <label htmlFor="resetEmail">Email address</label>
          <input
            id="resetEmail"
            name="resetEmail"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <button
            className={`primary ${isButtonActive ? 'primary-enabled' : ''}`}
            type="submit"
            disabled={!email.trim() || loading}
            aria-disabled={!email.trim() || loading}
          >
            Send reset email
          </button>
        </form>

        <div className="divider soft" />
        <div className="signup-block">
          <Link className="outline" to="/login">
            Back to Log in
          </Link>
        </div>
      </div>
    </div>
  )
}

export default ForgotPassword
