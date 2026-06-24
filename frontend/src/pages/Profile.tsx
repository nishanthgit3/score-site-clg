import { useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getUserScores } from '../services/api'
import LeaderboardTable from '../components/features/LeaderboardTable'
import { useState } from 'react'

export default function Profile() {
  const { username } = useParams<{ username: string }>()
  const [sort, setSort] = useState('recent')

  const scoresQuery = useQuery({
    queryKey: ['userScores', username],
    queryFn: () => getUserScores(username!),
    enabled: !!username,
  })

  const scores = scoresQuery.data || []
  const totalLikes = scores.reduce((sum: number, s: any) => sum + s.likes, 0)
  const totalDislikes = scores.reduce((sum: number, s: any) => sum + s.dislikes, 0)
  const reputation = totalLikes - totalDislikes

  return (
    <div className="page-container">
      <div className="profile-header">
        <div className="profile-avatar">
          {username?.charAt(0).toUpperCase()}
        </div>
        <h1 style={{ fontSize: '32px', marginBottom: '4px' }}>{username}</h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '14px' }}>
          Champion of the Realm
        </p>

        <div className="profile-stats">
          <div className="stat-card">
            <div className="stat-value">{scores.length}</div>
            <div className="stat-label">Submissions</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: reputation >= 0 ? 'var(--color-success)' : 'var(--color-error-light)' }}>
              {reputation >= 0 ? '+' : ''}{reputation}
            </div>
            <div className="stat-label">Reputation</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{totalLikes}</div>
            <div className="stat-label">Likes Earned</div>
          </div>
        </div>

        {/* Legendary badge for top performers */}
        {scores.length >= 10 && reputation >= 20 && (
          <div style={{ marginTop: '16px' }}>
            <span className="chip chip-legendary">★ Legendary Champion</span>
          </div>
        )}
      </div>

      <h2 style={{ marginBottom: '16px' }}>Score History</h2>

      {scoresQuery.isLoading ? (
        <div className="card" style={{ padding: 0 }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: '48px', marginBottom: '1px' }} />
          ))}
        </div>
      ) : (
        <LeaderboardTable
          scores={scores}
          sort={sort}
          onSortChange={setSort}
          showGame={true}
        />
      )}
    </div>
  )
}
