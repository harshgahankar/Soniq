import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { COLORS, CUSHIONS, DEFAULT_OPTIONS, FINISHES } from '../data/products'

/** The visitor's X1: shared by the homepage, configurator and product page. */
export const useConfiguration = create(
  persist(
    (set) => ({
      color: 'obsidian',
      ...DEFAULT_OPTIONS,
      lighting: 'studio',
      set: (next) => set(next),
      reset: () => set({ color: 'obsidian', ...DEFAULT_OPTIONS, lighting: 'studio' }),
    }),
    {
      name: 'soniq-configuration',
      merge: (saved, current) => ({
        ...current,
        color: COLORS[saved?.color] ? saved.color : current.color,
        finish: FINISHES[saved?.finish] ? saved.finish : current.finish,
        cushion: CUSHIONS[saved?.cushion] ? saved.cushion : current.cushion,
        lighting: ['studio', 'neon', 'dusk'].includes(saved?.lighting) ? saved.lighting : current.lighting,
      }),
    },
  ),
)
