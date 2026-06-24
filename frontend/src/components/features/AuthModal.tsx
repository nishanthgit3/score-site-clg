import { useState } from 'react'
import { useAuthStore } from '../../store/authStore'
import { useToastStore } from '../../store/toastStore'
import { registerUser, loginUser } from '../../services/api'

export default function AuthModal() {
  const { authModalMode, closeAuthModal, login, openAuthModal } = useAuthStore()
  const { addToast } = useToastStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
  })

  const isRegister = authModalMode === 'register'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let data
      if (isRegister) {
        data = await registerUser(form)
      } else {
        data = await loginUser({ email: form.email, password: form.password })
      }
      login(data.user, data.access_token)
      addToast(
        isRegister ? 'Welcome to GameScoreCC, adventurer!' : 'Welcome back, champion!',
        'success'
      )
    } catch (err: any) {
      const msg = err?.response?.data?.detail || 'Something went wrong'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={closeAuthModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">
          {isRegister ? '⚔ Begin Your Quest' : '🛡 Return, Champion'}
        </h2>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <div className="form-group">
              <label className="form-label" htmlFor="auth-username">Username</label>
              <input
                id="auth-username"
                className="form-input"
                type="text"
                placeholder="Enter your champion name"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
                minLength={3}
                maxLength={30}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              className="form-input"
              type="email"
              placeholder="your@email.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              className="form-input"
              type="password"
              placeholder="At least 6 characters"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
              minLength={6}
            />
          </div>

          {error && <p className="form-error" style={{ marginBottom: '16px' }}>{error}</p>}

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={loading}
            id="auth-submit-btn"
          >
            {loading ? '...' : isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '14px', color: 'var(--color-text-muted)' }}>
          {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          <button
            onClick={() => openAuthModal(isRegister ? 'login' : 'register')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--color-primary)',
              cursor: 'pointer',
              fontFamily: 'var(--font-body)',
              fontSize: '14px',
              textDecoration: 'underline',
            }}
          >
            {isRegister ? 'Sign In' : 'Join Now'}
          </button>
        </p>
      </div>
    </div>
  )
}
