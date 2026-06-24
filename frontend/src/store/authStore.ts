import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UserData {
  id: number
  username: string
  email: string
  created_at: string
  total_submissions: number
  reputation: number
}

interface AuthState {
  user: UserData | null
  token: string | null
  isAuthenticated: boolean
  showAuthModal: boolean
  authModalMode: 'login' | 'register'
  showSubmitModal: boolean

  login: (user: UserData, token: string) => void
  logout: () => void
  setUser: (user: UserData) => void
  openAuthModal: (mode: 'login' | 'register') => void
  closeAuthModal: () => void
  openSubmitModal: () => void
  closeSubmitModal: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      showAuthModal: false,
      authModalMode: 'login',
      showSubmitModal: false,

      login: (user, token) =>
        set({ user, token, isAuthenticated: true, showAuthModal: false }),
      logout: () =>
        set({ user: null, token: null, isAuthenticated: false }),
      setUser: (user) => set({ user }),
      openAuthModal: (mode) =>
        set({ showAuthModal: true, authModalMode: mode }),
      closeAuthModal: () => set({ showAuthModal: false }),
      openSubmitModal: () => set({ showSubmitModal: true }),
      closeSubmitModal: () => set({ showSubmitModal: false }),
    }),
    {
      name: 'gamescorecc-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)
