import { AnimatePresence, motion } from 'motion/react'
import { useUI } from '../../store/uiStore'

export function Toasts() {
  const { toasts, dismiss } = useUI()
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex flex-col items-center gap-2 px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="pointer-events-auto flex min-h-12 items-center gap-5 rounded-[3px] bg-platinum px-5 text-[0.9375rem] font-medium text-deep">
            {t.message}
            {t.action && (
              <button type="button" className="min-h-11 underline underline-offset-4" onClick={() => { t.action.run(); dismiss(t.id) }}>{t.action.label}</button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
