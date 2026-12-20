import { useState } from 'react'

export const HOTSPOTS = {
  x1: [
    { id: 'ring', point: [2.06, -0.82, 0.62], title: 'Status ring', text: 'Breathes while pairing, steady when connected, and goes dark while you listen.' },
    { id: 'yoke', point: [1.62, 0.55, 0], title: 'Floating yoke', text: 'Aluminium arms pivot at two points so each cup finds its own angle.' },
    { id: 'band', point: [0, 1.92, 0.3], title: 'Scalloped rest', text: 'Padding is shaped to spread 264 grams along the crown.' },
    { id: 'pad', point: [-1.05, -0.82, 0.75], title: 'Magnetic cushions', text: 'Lift off to clean or replace. No clips, no tools.' },
  ],
}

/** Information points placed over the model by PinTracker. Only one is open at a time. */
export function ProductHotspots({ slug, pins }) {
  const [open, setOpen] = useState(null)
  return (HOTSPOTS[slug] ?? []).map((s) => (
    <div key={s.id} ref={(el) => void (pins[s.id] = el)} className={`absolute left-0 top-0 ${open === s.id ? 'z-[4]' : 'z-[3]'}`}>
      <button type="button" aria-label={s.title} aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? null : s.id)} className="hotspot absolute -left-[22px] -top-[22px] grid size-11 place-items-center"><i /></button>
      {open === s.id && (
        <div role="status" className="absolute left-0 top-6 w-56 -translate-x-1/2 border border-line bg-obsidian/95 p-4">
          <p className="font-display font-medium">{s.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-titanium">{s.text}</p>
        </div>
      )}
    </div>
  ))
}
