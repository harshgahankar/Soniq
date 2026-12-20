import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Heart, Menu, Search, ShoppingBag } from 'lucide-react'
import { useCart } from '../../store/cartStore'
import { useUI } from '../../store/uiStore'
import { useWishlist } from '../../store/wishlistStore'
import { IconButton } from '../ui/Buttons'
import { Wordmark } from '../ui/Logo'
import { MegaMenu } from './MegaMenu'
import { MobileMenu } from './MobileMenu'

const NAV = [
  { to: '/shop', name: 'Shop' },
  { to: '/technology', name: 'Technology' },
  { to: '/configurator', name: 'Experience' },
  { to: '/compare', name: 'Compare' },
  { to: '/about', name: 'About' },
]

function Count({ n }) {
  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.span key={n} initial={{ scale: 0.4, y: 4 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 18 }} className="absolute right-0.5 top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-cyan px-1 text-[11px] font-semibold leading-none text-deep" aria-hidden="true">
          {n}
        </motion.span>
      )}
    </AnimatePresence>
  )
}

export function NavigationBar() {
  const { scrollY } = useScroll()
  const { pathname } = useLocation()
  const [solid, setSolid] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [mega, setMega] = useState(false)
  const header = useRef()
  const count = useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0))
  const setCart = useCart((s) => s.setOpen)
  const wished = useWishlist((s) => s.items.length)
  const setUI = useUI((s) => s.set)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setSolid(y > 40)
    // Steps aside on the way down, returns on the first upward scroll.
    if (Math.abs(y - prev) > 4) setHidden(y > 500 && y > prev)
  })
  useEffect(() => {
    setMega(false)
    setHidden(false)
  }, [pathname])

  return (
    <motion.header
      ref={header}
      animate={{ y: hidden && !mega ? '-101%' : 0 }}
      transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
      onFocus={() => setHidden(false)}
      onPointerLeave={() => setMega(false)}
      onKeyDown={(e) => e.key === 'Escape' && setMega(false)}
      onBlur={(e) => !header.current.contains(e.relatedTarget) && setMega(false)}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${mega ? 'border-line bg-obsidian' : solid ? 'border-line/70 bg-obsidian/85 backdrop-blur-md' : 'border-transparent'}`}
    >
      <div className="wrap grid h-[var(--nav-h)] grid-cols-[1fr_auto] items-center lg:grid-cols-[1fr_auto_1fr]">
        <Link to="/" aria-label="SONIQ home" className="inline-flex min-h-11 w-fit items-center"><Wordmark className="h-[18px] w-auto md:h-5" /></Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex">
            {NAV.map((n) => (
              <li key={n.to} onPointerEnter={(e) => e.pointerType === 'mouse' && setMega(n.to === '/shop')} className="flex items-center">
                <NavLink to={n.to} className="relative flex h-[var(--nav-h)] items-center px-4 text-[0.9375rem] text-platinum/85 transition-colors hover:text-platinum aria-[current=page]:text-platinum xl:px-5">
                  {({ isActive }) => (
                    <>
                      {n.name}
                      {isActive && <motion.i layoutId="nav-active" className="absolute inset-x-4 bottom-[22px] h-px bg-cyan xl:inset-x-5" />}
                    </>
                  )}
                </NavLink>
                {n.to === '/shop' && (
                  <button type="button" aria-expanded={mega} aria-controls="mega" aria-label="Show products" onClick={() => setMega((m) => !m)} className="-ml-4 grid h-11 w-6 place-items-center text-titanium hover:text-platinum">
                    <svg viewBox="0 0 10 6" className={`w-2.5 transition-transform duration-300 ${mega ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="m1 1 4 4 4-4" /></svg>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="-mr-2.5 flex justify-end">
          <IconButton label="Search" onClick={() => setUI({ searchOpen: true })}><Search size={20} strokeWidth={1.7} /></IconButton>
          <IconButton to="/wishlist" label={`Wishlist, ${wished} saved`} className="!hidden sm:!grid"><Heart size={20} strokeWidth={1.7} /><Count n={wished} /></IconButton>
          <IconButton label={`Shopping bag, ${count} items`} onClick={() => setCart(true)}><ShoppingBag size={20} strokeWidth={1.7} /><Count n={count} /></IconButton>
          <IconButton label="Menu" className="lg:!hidden" onClick={() => setUI({ menuOpen: true })}><Menu size={22} strokeWidth={1.7} /></IconButton>
        </div>
      </div>
      <MegaMenu open={mega} />
      <MobileMenu />
    </motion.header>
  )
}
