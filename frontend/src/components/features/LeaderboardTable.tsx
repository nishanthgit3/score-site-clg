import { Link } from 'react-router-dom'
import VoteButtons from './VoteButtons'

interface ScoreData {
  id: number
  score: number
  time_ms: number
  proof_url: string
  category: string
  status: string
  created_at: string
  username: string
  game_title: string
  game_slug: string
  likes: number
  dislikes: number
  user_vote: number | null
}

interface LeaderboardTableProps {
  scores: ScoreData[]
  sort: string
  onSortChange: (sort: string) => void
  showGame?: boolean
}

function formatTime(ms: number): string {
  const hours = Math.floor(ms / 3600000)
  const minutes = Math.floor((ms % 3600000) / 60000)
  const seconds = Math.floor((ms % 60000) / 1000)
  const millis = ms % 1000
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${String(millis).padStart(3, '0')}`
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return `${Math.floor(days / 30)}mo ago`
}

function getRankClass(rank: number): string {
  if (rank === 1) return 'rank-cell gold'
  if (rank === 2) return 'rank-cell silver'
  if (rank === 3) return 'rank-cell bronze'
  return 'rank-cell'
}

function getRankIcon(rank: number): string {
  if (rank === 1) return '👑'
  if (rank === 2) return '🥈'
  if (rank === 3) return '🥉'
  return `#${rank}`
}

function getStatusChip(status: string): JSX.Element {
  const cls = status === 'approved' ? 'chip-status-success'
    : status === 'rejected' ? 'chip-status-error'
    : 'chip-status-warning'
  return <span className={`chip ${cls}`}>{status}</span>
}

export default function LeaderboardTable({ scores, sort, onSortChange, showGame = true }: LeaderboardTableProps) {
  const SortIcon = ({ field }: { field: string }) => (
    <span style={{ marginLeft: '4px', opacity: sort === field ? 1 : 0.3 }}>
      {sort === field ? (field === 'time' ? '↑' : '↓') : '⇅'}
    </span>
  )

  if (scores.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🏰</div>
        <h3>No Scores Yet</h3>
        <p>Be the first to claim glory on this leaderboard!</p>
      </div>
    )
  }

  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
      <table className="leaderboard-table">
        <thead>
          <tr>
            <th style={{ width: '60px', textAlign: 'center' }}>Rank</th>
            <th>Player</th>
            {showGame && <th>Game</th>}
            <th className="sortable" onClick={() => onSortChange('score')}>
              Score <SortIcon field="score" />
            </th>
            <th className="sortable" onClick={() => onSortChange('time')}>
              Time <SortIcon field="time" />
            </th>
            <th>Category</th>
            <th>Proof</th>
            <th className="sortable" onClick={() => onSortChange('votes')}>
              Votes <SortIcon field="votes" />
            </th>
            <th className="sortable" onClick={() => onSortChange('recent')}>
              Submitted <SortIcon field="recent" />
            </th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {scores.map((s, idx) => (
            <tr key={s.id}>
              <td className={getRankClass(idx + 1)}>{getRankIcon(idx + 1)}</td>
              <td>
                <Link to={`/profile/${s.username}`} className="username-link">
                  {s.username}
                </Link>
              </td>
              {showGame && (
                <td style={{ fontFamily: 'var(--font-headline)', fontSize: '13px' }}>
                  {s.game_title}
                </td>
              )}
              <td className="score-value">{s.score.toLocaleString()}</td>
              <td className="time-value">{formatTime(s.time_ms)}</td>
              <td>
                <span className="chip chip-filter" style={{ cursor: 'default' }}>
                  {s.category}
                </span>
              </td>
              <td>
                <a
                  href={s.proof_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="proof-link"
                >
                  View ↗
                </a>
              </td>
              <td>
                <VoteButtons
                  scoreId={s.id}
                  likes={s.likes}
                  dislikes={s.dislikes}
                  userVote={s.user_vote}
                />
              </td>
              <td style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>
                {timeAgo(s.created_at)}
              </td>
              <td>{getStatusChip(s.status)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
