import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getScores, getGames } from '../services/api'
import LeaderboardTable from '../components/features/LeaderboardTable'
import { useAuthStore } from '../store/authStore'

export default function Home() {
  const [sort, setSort] = useState('score')
  const [gameFilter, setGameFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const { isAuthenticated, openAuthModal, openSubmitModal } = useAuthStore()

  const CATEGORIES = ['Any%', '100%', 'Glitchless', 'High Score', 'Low%', 'Other']

  const scoresQuery = useQuery({
    queryKey: ['scores', { sort, game: gameFilter, category: categoryFilter }],
    queryFn: () =>
      getScores({
        sort,
        game: gameFilter || undefined,
        category: categoryFilter || undefined,
        limit: 100,
      }),
  })

  const gamesQuery = useQuery({
    queryKey: ['games'],
    queryFn: getGames,
  })

  const handleSubmitClick = () => {
    if (!isAuthenticated) {
      openAuthModal('register')
    } else {
      openSubmitModal()
    }
  }

  return (
    <div className="page-container">
      {/* Hero Header */}
      <div className="page-header">
        <h1>⚔ Global Leaderboard</h1>
        <p>Where legends are forged and records are shattered</p>
        <div style={{ marginTop: '24px' }}>
          <button
            className="btn btn-primary btn-lg"
            onClick={handleSubmitClick}
            id="hero-submit-btn"
          >
            🏆 Submit Your Score
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <select
          className="form-input"
          value={gameFilter}
          onChange={(e) => setGameFilter(e.target.value)}
          id="filter-game"
          style={{ maxWidth: '220px' }}
        >
          <option value="">All Games</option>
          {gamesQuery.data?.map((g: any) => (
            <option key={g.slug} value={g.slug}>
              {g.title} ({g.score_count})
            </option>
          ))}
        </select>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            className={`chip chip-filter ${categoryFilter === '' ? 'active' : ''}`}
            onClick={() => setCategoryFilter('')}
            id="filter-cat-all"
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`chip chip-filter ${categoryFilter === c ? 'active' : ''}`}
              onClick={() => setCategoryFilter(categoryFilter === c ? '' : c)}
              id={`filter-cat-${c.toLowerCase().replace(/[^a-z]/g, '')}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard */}
      {scoresQuery.isLoading ? (
        <div className="card" style={{ padding: 0 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '48px', marginBottom: '1px' }} />
          ))}
        </div>
      ) : scoresQuery.isError ? (
        <div className="empty-state">
          <div className="empty-state-icon">⚠</div>
          <h3>Failed to Load Leaderboard</h3>
          <p>The server may be offline. Please try again later.</p>
        </div>
      ) : (
        <LeaderboardTable
          scores={scoresQuery.data || []}
          sort={sort}
          onSortChange={setSort}
        />
      )}

      {/* Stats Footer */}
      {gamesQuery.data && gamesQuery.data.length > 0 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '32px',
          marginTop: '48px',
          flexWrap: 'wrap',
        }}>
          <div className="stat-card">
            <div className="stat-value">{gamesQuery.data.length}</div>
            <div className="stat-label">Games</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">
              {gamesQuery.data.reduce((sum: number, g: any) => sum + g.score_count, 0)}
            </div>
            <div className="stat-label">Total Scores</div>
          </div>
        </div>
      )}
    </div>
  )
}
