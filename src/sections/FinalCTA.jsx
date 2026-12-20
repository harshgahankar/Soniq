import { useRef } from 'react'
import { SectionHeading } from '../components/animation/Reveal'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { useStageSection } from '../hooks/useStageSection'

const END = { x: 0.2, y: -0.02, s: 1.95, rx: 0.1, ry: -0.92, fx: 0.9, fy: -0.35, float: 0.5 }
const FRAMES = [
  { at: 0, pose: { ...END, ry: -1.5, s: 1.6 }, portrait: { x: 0, y: 0.16, s: 1.25 } },
  { at: 1, pose: END, portrait: { x: 0.05, y: 0.16, s: 1.5 } },
]

export function FinalCTA() {
  const ref = useRef()
  useStageSection('final', ref, FRAMES, { start: 'top bottom', end: 'bottom bottom' })
  return (
    <section ref={ref} className="relative z-[2] h-svh min-h-[640px] overflow-hidden" aria-label="Shop SONIQ">
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,#050506cc,transparent_45%)] md:bg-[linear-gradient(to_right,#050506e6_10%,transparent_60%)]" />
      <div className="wrap relative flex h-full flex-col justify-end pb-12 md:justify-center md:pb-0">
        <SectionHeading lines={['Beyond sound.', 'Beyond ordinary.']} className="display !text-[clamp(2.9rem,8.4vw,8.75rem)]" />
        <div className="mt-8 flex flex-wrap gap-3 md:mt-12">
          <PrimaryButton to="/product/x1" magnetic>Shop SONIQ X1</PrimaryButton>
          <SecondaryButton to="/shop" className="bg-obsidian/40">Explore collection</SecondaryButton>
        </div>
      </div>
    </section>
  )
}
