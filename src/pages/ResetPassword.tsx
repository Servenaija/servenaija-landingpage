import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Eye, EyeOff } from 'lucide-react'
import { api } from '../lib/api'
import { SEO } from '../components'

type Status = 'idle' | 'loading' | 'success' | 'error'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accountType, setAccountType] = useState<'customer' | 'provider'>(() => {
    const t = searchParams.get('type')
    return (t === 'customer' || t === 'provider') ? t : 'customer'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')

  const email = searchParams.get('email') || ''

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!email) {
      setStatus('error')
      setMessage('Email is required to reset password.')
      return
    }

    if (password.length < 8) {
      setStatus('error')
      setMessage('Password must be at least 8 characters long.')
      return
    }

    if (password !== confirmPassword) {
      setStatus('error')
      setMessage('Passwords do not match.')
      return
    }

    setStatus('loading')
    setMessage('')

    try {
      const res = await api.resetPassword(email, password, confirmPassword, accountType)
      if (res.status) {
        setStatus('success')
        setMessage(res.message || 'Password reset successfully! You can now sign in.')
        // Redirect to home after 3 seconds
        setTimeout(() => {
          navigate('/')
        }, 3000)
      } else {
        setStatus('error')
        setMessage(res.message || 'Something went wrong. Please try again.')
      }
    } catch (e: any) {
      setStatus('error')
      setMessage(e.message || 'Could not reach the server. Please check your connection and try again.')
    }
  }

  return (
    <main className="page">
      <SEO
        title="Reset Password"
        description="Set a new password for your ServeNaija account. Create a secure password to protect your account."
        canonicalUrl="/reset-password"
      />
      <section className="page-hero page-hero--center">
        <div className="page-hero__inner">
          <div className="page-hero__copy">
            <p className="page-eyebrow">🔑 Reset Password</p>
            <h1 className="page-hero__title">
              Set your <span>new password</span>
            </h1>
            <p className="page-hero__text">
              Create a new password for your account. Make sure it's secure and easy to remember.
            </p>

            {/* Account type selector: Customer or Provider */}
            <div className="rp-account-type">
              <span className="rp-account-type__label">I am a</span>
              <div className="rp-account-type__group" role="radiogroup" aria-label="Account type">
                <button
                  type="button"
                  role="radio"
                  aria-checked={accountType === 'customer'}
                  onClick={() => setAccountType('customer')}
                  className={`rp-account-type__btn ${accountType === 'customer' ? 'rp-account-type__btn--active' : ''}`}
                >
                  Customer
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={accountType === 'provider'}
                  onClick={() => setAccountType('provider')}
                  className={`rp-account-type__btn ${accountType === 'provider' ? 'rp-account-type__btn--active' : ''}`}
                >
                  Provider
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="rp-form" noValidate>
              <div className="rp-form__field">
                <label htmlFor="rp-password" className="rp-form__label">
                  New Password
                </label>
                <div className="rp-input-wrapper">
                  <input
                    id="rp-password"
                    type={showPassword ? 'text' : 'password'}
                    className="rp-form__input rp-form__input--with-toggle"
                    placeholder="Enter new password (min. 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={status === 'loading' || status === 'success'}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="rp-toggle-password"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} strokeWidth={1.6} /> : <Eye size={18} strokeWidth={1.6} />}
                  </button>
                </div>
              </div>

              <div className="rp-form__field">
                <label htmlFor="rp-confirm" className="rp-form__label">
                  Confirm Password
                </label>
                <div className="rp-input-wrapper">
                  <input
                    id="rp-confirm"
                    type={showConfirmPassword ? 'text' : 'password'}
                    className="rp-form__input rp-form__input--with-toggle"
                    placeholder="Confirm your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={status === 'loading' || status === 'success'}
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    className="rp-toggle-password"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPassword ? <EyeOff size={18} strokeWidth={1.6} /> : <Eye size={18} strokeWidth={1.6} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--block"
                disabled={status === 'loading' || status === 'success'}
              >
                {status === 'loading' ? 'Updating password…' : status === 'success' ? 'Password updated!' : 'Reset password'}
              </button>
            </form>

            {status === 'success' && (
              <div className="rp-alert rp-alert--success" role="status">
                <strong>✓ Password updated</strong>
                <p>{message}</p>
                <p className="rp-alert__hint">Redirecting you to the homepage…</p>
              </div>
            )}

            {status === 'error' && (
              <div className="rp-alert rp-alert--error" role="alert">
                <strong>Something went wrong</strong>
                <p>{message}</p>
                {!email ? (
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={() => navigate('/forgot-password')}
                  >
                    Request new magic link
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}