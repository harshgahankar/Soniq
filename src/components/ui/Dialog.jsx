import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { lockScroll } from '../../utils/motion'
import { IconButton } from './Buttons'

const VARIANTS = {
  right: { panel: 'ml-auto h-full w-full max-w-[480px] border-l border-line bg-obsidian', from: { x: '100%' }, to: { x: 0 } },
  center: { panel: 'm-auto max-h-[92dvh] w-[min(960px,calc(100vw-32px))] overflow-y-auto border border-line bg-obsidian rounded-[4px]', from: { opacity: 0, y: 24 }, to: { opacity: 1, y: 0 } },
  full: { panel: 'h-full w-full overflow-y-auto bg-deep', from: { opacity: 0 }, to: { opacity: 1 } },
}

function Sheet({ onClose, label, variant, children }) {
  const ref = useRef()
  const v = VARIANTS[variant]
  useEffect(() => {
    const el = ref.current
    const opener = document.activeElement
    // Native modal dialogs supply focus trapping, Escape, inert background and the top layer.
    el.showModal()
    const unlock = lockScroll()
    return () => {
      unlock()
      el.close()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className="fixed inset-0 m-0 h-dvh w-screen overflow-hidden bg-transparent p-0"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      <motion.div className="absolute inset-0 bg-deep/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      <div className="pointer-events-none relative flex h-full">
        <motion.div className={`pointer-events-auto relative ${v.panel}`} initial={v.from} animate={v.to} exit={v.from} transition={{ type: 'tween', duration: 0.38, ease: [0.2, 0.8, 0.2, 1] }}>
          {children}
        </motion.div>
      </div>
    </dialog>
  )
}

export function Dialog({ open, ...props }) {
  return <AnimatePresence>{open && <Sheet key="sheet" variant="center" {...props} />}</AnimatePresence>
}

/** Centred dialog with a title and close button. */
export function Modal({ open, onClose, title, children }) {
  return (
    <Dialog open={open} onClose={onClose} label={title}>
      <div className="flex items-center justify-between border-b border-line py-3 pl-6 pr-3">
        <h2 className="font-display text-lg font-medium">{title}</h2>
        <IconButton label="Close" onClick={onClose}><X size={20} /></IconButton>
      </div>
      <div className="p-6 md:p-8">{children}</div>
    </Dialog>
  )
}
