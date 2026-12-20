import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { Meta } from '../components/ui/Meta'

/** Static between stations: the tuning line never settles. */
export default function NotFound() {
  const ref = useCanvasLoop((c, w, h, t) => {
    c.clearRect(0, 0, w, h)
    for (let k = 0; k < 3; k++) {
      c.beginPath()
      for (let x = 0; x <= w; x += 4) {
        const u = x / w
        const burst = Math.exp(-Math.pow((u - 0.5 - 0.22 * Math.sin(t * 0.5 + k)) / 0.16, 2))
        const y = h / 2 + burst * h * 0.34 * Math.sin(x * (0.09 + k * 0.05) + t * (5 + k * 3)) * Math.sin(x * 0.37 + t * 11 * (k + 1))
        x ? c.lineTo(x, y) : c.moveTo(x, y)
      }
      c.strokeStyle = ['#00f5d4', '#8b5cf699', '#f5f5f733'][k]
      c.lineWidth = k ? 1 : 1.75
      c.stroke()
    }
  })
  return (
    <div className="relative flex min-h-svh flex-col justify-end overflow-hidden">
      <Meta title="Page not found" description="This page is not on our dial." />
      <canvas ref={ref} aria-hidden="true" className="absolute inset-x-0 top-[8vh] h-[52vh] w-full" />
      <div className="wrap relative pb-20">
        <h1 className="display !text-[clamp(3rem,9vw,9rem)]">Off the dial.</h1>
        <p className="lead mt-6 max-w-[44ch]">There is nothing broadcasting at this address. The page may have moved, or the link may be mistyped.</p>
        <div className="mt-8 flex flex-wrap gap-3"><PrimaryButton to="/">Back to home</PrimaryButton><SecondaryButton to="/shop">Shop products</SecondaryButton></div>
      </div>
    </div>
  )
}
