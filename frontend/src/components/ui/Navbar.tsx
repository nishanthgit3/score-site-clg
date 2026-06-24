import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'

export default function Navbar() {
  const location = useLocation()
  const { isAuthenticated, user, openAuthModal, openSubmitModal, logout } = useAuthStore()

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <span className="brand-icon">⚔</span>
        GameScoreCC
      </Link>

      <div className="navbar-links">
        <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
          Leaderboard
        </Link>

        {isAuthenticated ? (
          <>
            <button onClick={openSubmitModal} id="nav-submit-btn">Submit Score</button>
            <Link
              to={`/profile/${user?.username}`}
              className={location.pathname.startsWith('/profile') ? 'active' : ''}
              id="nav-profile-link"
            >
              {user?.username}
            </Link>
            <button onClick={logout} id="nav-logout-btn">Logout</button>
          </>
        ) : (
          <>
            <button onClick={() => openAuthModal('login')} id="nav-login-btn">Sign In</button>
            <button
              onClick={() => openAuthModal('register')}
              className="btn btn-primary btn-sm"
              id="nav-register-btn"
              style={{ marginLeft: '-8px' }}
            >
              Join Now
            </button>
          </>
        )}
      </div>
    </nav>
  )
}
