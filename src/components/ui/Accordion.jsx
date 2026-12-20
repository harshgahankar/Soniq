import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'

/** items: [{ id?, title, content }] */
export function Accordion({ items, defaultOpen = null, heading: Heading = 'h3' }) {
  const [open, setOpen] = useState(defaultOpen)
  const uid = useId()
  return (
    <div className="border-t border-line">
      {items.map((it, i) => {
        const on = open === i
        return (
          <div key={it.title} className="border-b border-line">
            <Heading>
              <button type="button" aria-expanded={on} aria-controls={`${uid}-${i}`} onClick={() => setOpen(on ? null : i)} className="flex min-h-16 w-full items-center justify-between gap-6 py-4 text-left font-display text-lg font-medium transition-colors hover:text-cyan">
                {it.title}
                <span className="relative size-4 shrink-0" aria-hidden="true">
                  <i className="absolute inset-x-0 top-1/2 h-px bg-current" />
                  <i className={`absolute inset-x-0 top-1/2 h-px bg-current transition-transform duration-300 ${on ? '' : 'rotate-90'}`} />
                </span>
              </button>
            </Heading>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div id={`${uid}-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }} className="overflow-hidden">
                  <div className="body max-w-[68ch] pb-6">{it.content}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
    </div>
  )
}
