import { create } from 'zustand'
import { persist } from 'zustand/middleware'

let toastId = 0
export const useUI = create((set) => ({
  searchOpen: false,
  menuOpen: false,
  toasts: [],
  set: (next) => set(next),
  toast: (message, action) => {
    const id = ++toastId
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, message, action }] }))
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))

/** Small preferences kept on this device. */
export const usePreferences = create(
  persist(
    (set) => ({
      recentSearches: [],
      newsletterEmail: '',
      volume: 0.6,
      compare: ['x1', 'x1-pro', 'air'],
      checkout: null,
      order: null,
      set: (next) => set(next),
      addSearch: (q) => set((s) => ({ recentSearches: [q, ...s.recentSearches.filter((r) => r.toLowerCase() !== q.toLowerCase())].slice(0, 5) })),
    }),
    { name: 'soniq-preferences' },
  ),
)

/** Opening sequence progress, 0 to 1 across fonts, 3D code and the first drawn frame. */
export const useLoad = create((set) => ({
  fonts: 0, code: 0, frame: 0, done: false,
  set: (next) => set(next),
}))
