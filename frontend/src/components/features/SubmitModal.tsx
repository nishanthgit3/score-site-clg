import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../../store/authStore'
import { useToastStore } from '../../store/toastStore'
import { submitScore } from '../../services/api'

const CATEGORIES = ['Any%', '100%', 'Glitchless', 'High Score', 'Low%', 'Other']

function parseTimeToMs(timeStr: string): number | null {
  // Accept HH:MM:SS:ms or HH:MM:SS.ms
  const match = timeStr.match(/^(\d{1,2}):(\d{2}):(\d{2})[:.](\d{1,3})$/)
  if (!match) return null
  const [, h, m, s, ms] = match
  const msStr = ms.padEnd(3, '0')
  return (
    parseInt(h) * 3600000 +
    parseInt(m) * 60000 +
    parseInt(s) * 1000 +
    parseInt(msStr)
  )
}

export default function SubmitModal() {
  const { closeSubmitModal } = useAuthStore()
  const { addToast } = useToastStore()
  const queryClient = useQueryClient()

  const [form, setForm] = useState({
    game_title: '',
    score: '',
    time: '00:00:00:000',
    proof_url: '',
    category: 'Any%',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const mutation = useMutation({
    mutationFn: submitScore,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scores'] })
      queryClient.invalidateQueries({ queryKey: ['games'] })
      closeSubmitModal()
      addToast('Score submitted! Awaiting community review.', 'success')
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || 'Failed to submit score'
      addToast(msg, 'error')
    },
  })

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}
    if (!form.game_title.trim()) newErrors.game_title = 'Game title is required'
    if (!form.score || parseInt(form.score) < 0) newErrors.score = 'Enter a valid score'
    const ms = parseTimeToMs(form.time)
    if (ms === null || ms < 0) newErrors.time = 'Format: HH:MM:SS:ms'
    const proofPattern = /^https?:\/\/(www\.)?(youtube\.com\/watch\?v=[\w-]+|youtu\.be\/[\w-]+|twitch\.tv\/videos\/\d+|clips\.twitch\.tv\/[\w-]+|imgur\.com\/[\w]+)/
    if (!proofPattern.test(form.proof_url)) newErrors.proof_url = 'Must be a YouTube, Twitch, or Imgur link'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    mutation.mutate({
      game_title: form.game_title.trim(),
      score: parseInt(form.score),
      time_ms: parseTimeToMs(form.time)!,
      proof_url: form.proof_url,
      category: form.category,
    })
  }

  return (
    <div className="modal-overlay" onClick={closeSubmitModal}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal-title">🏆 Submit Your Achievement</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="submit-game">Game Title</label>
            <input
              id="submit-game"
              className={`form-input ${errors.game_title ? 'error' : ''}`}
              type="text"
              placeholder="e.g., Dark Souls III"
              value={form.game_title}
              onChange={(e) => setForm({ ...form, game_title: e.target.value })}
            />
            {errors.game_title && <p className="form-error">{errors.game_title}</p>}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="submit-score">Score</label>
              <input
                id="submit-score"
                className={`form-input ${errors.score ? 'error' : ''}`}
                type="number"
                min="0"
                placeholder="0"
                value={form.score}
                onChange={(e) => setForm({ ...form, score: e.target.value })}
              />
              {errors.score && <p className="form-error">{errors.score}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="submit-time">Time (HH:MM:SS:ms)</label>
              <input
                id="submit-time"
                className={`form-input ${errors.time ? 'error' : ''}`}
                type="text"
                placeholder="00:00:00:000"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
              />
              {errors.time && <p className="form-error">{errors.time}</p>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="submit-category">Category</label>
            <select
              id="submit-category"
              className="form-input"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="submit-proof">Proof URL</label>
            <input
              id="submit-proof"
              className={`form-input ${errors.proof_url ? 'error' : ''}`}
              type="url"
              placeholder="https://youtube.com/watch?v=..."
              value={form.proof_url}
              onChange={(e) => setForm({ ...form, proof_url: e.target.value })}
            />
            {errors.proof_url && <p className="form-error">{errors.proof_url}</p>}
            <p className="form-helper">YouTube, Twitch, or Imgur links only</p>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%' }}
            disabled={mutation.isPending}
            id="submit-score-btn"
          >
            {mutation.isPending ? 'Submitting...' : '⚔ Submit Score'}
          </button>
        </form>
      </div>
    </div>
  )
}
