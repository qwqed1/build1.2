import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      role: null, // 'student' | 'employer' | 'admin'
      token: null,
      
      login: (userData, token) => {
        if (token) {
          localStorage.setItem('token', token)
        }
        set({
          user: userData,
          isAuthenticated: true,
          role: userData.role,
          token: token || get().token,
        })
      },
      
      logout: () => {
        localStorage.removeItem('token')
        set({
          user: null,
          isAuthenticated: false,
          role: null,
          token: null,
        })
      },

      updateUser: (userData) => set({
        user: { ...get().user, ...userData },
      }),

      setToken: (token) => {
        localStorage.setItem('token', token)
        set({ token })
      },

      getToken: () => {
        return get().token || localStorage.getItem('token')
      },

      isLoggedIn: () => {
        return get().isAuthenticated && !!get().user
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        role: state.role,
        token: state.token,
      }),
    }
  )
)
