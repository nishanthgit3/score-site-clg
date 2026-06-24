import axios from 'axios'
import { useAuthStore } from '../store/authStore'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Inject JWT token
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ---- Auth ----
export const registerUser = (data: { username: string; email: string; password: string }) =>
  api.post('/auth/register', data).then((r) => r.data)

export const loginUser = (data: { email: string; password: string }) =>
  api.post('/auth/login', data).then((r) => r.data)

export const getMe = () => api.get('/auth/me').then((r) => r.data)

// ---- Games ----
export const getGames = () => api.get('/games/').then((r) => r.data)

// ---- Scores ----
export interface ScoreParams {
  game?: string
  sort?: string
  category?: string
  limit?: number
  offset?: number
}

export const getScores = (params: ScoreParams = {}) =>
  api.get('/scores/', { params }).then((r) => r.data)

export const getScore = (id: number) => api.get(`/scores/${id}`).then((r) => r.data)

export const getUserScores = (username: string) =>
  api.get(`/scores/user/${username}`).then((r) => r.data)

export const submitScore = (data: {
  game_title: string
  score: number
  time_ms: number
  proof_url: string
  category: string
}) => api.post('/scores/', data).then((r) => r.data)

// ---- Votes ----
export const castVote = (scoreId: number, vote_value: number) =>
  api.post(`/votes/${scoreId}`, { vote_value }).then((r) => r.data)

export default api
