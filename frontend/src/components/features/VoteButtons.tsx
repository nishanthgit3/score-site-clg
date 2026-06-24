import { useMutation, useQueryClient } from '@tanstack/react-query'
import { castVote } from '../../services/api'
import { useAuthStore } from '../../store/authStore'
import { useToastStore } from '../../store/toastStore'

interface VoteButtonsProps {
  scoreId: number
  likes: number
  dislikes: number
  userVote: number | null
}

export default function VoteButtons({ scoreId, likes, dislikes, userVote }: VoteButtonsProps) {
  const { isAuthenticated, openAuthModal } = useAuthStore()
  const { addToast } = useToastStore()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (voteValue: number) => castVote(scoreId, voteValue),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scores'] })
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.detail || 'Failed to vote'
      addToast(msg, 'error')
    },
  })

  const handleVote = (value: number) => {
    if (!isAuthenticated) {
      openAuthModal('login')
      return
    }
    mutation.mutate(value)
  }

  return (
    <div className="vote-group">
      <button
        className={`vote-btn ${userVote === 1 ? 'active-like' : ''}`}
        onClick={() => handleVote(1)}
        disabled={mutation.isPending}
        title="Like"
        id={`vote-like-${scoreId}`}
      >
        ▲ {likes}
      </button>
      <button
        className={`vote-btn ${userVote === -1 ? 'active-dislike' : ''}`}
        onClick={() => handleVote(-1)}
        disabled={mutation.isPending}
        title="Dislike"
        id={`vote-dislike-${scoreId}`}
      >
        ▼ {dislikes}
      </button>
    </div>
  )
}
