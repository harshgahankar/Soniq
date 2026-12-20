import { useEffect, useLayoutEffect } from 'react'
import { Outlet, ScrollRestoration, useLocation, useNavigation } from 'react-router-dom'
import { motion } from 'motion/react'
import { stopAudio } from '../../utils/audio'
import { scrollTo, ScrollTrigger, settleScroll, startLenis } from '../../utils/motion'
import { NavigationBar } from '../navigation/NavigationBar'
import { SearchOverlay } from '../navigation/SearchOverlay'
import { CartDrawer } from '../shopping/CartDrawer'
import { Toasts } from '../ui/Toast'
import { Footer } from './Footer'

export function Layout() {
  const { pathname, hash } = useLocation()
  const busy = useNavigation().state === 'loading'
  useEffect(startLenis, [])
  useLayoutEffect(() => {
    settleScroll()
    stopAudio()
  }, [pathname])
  useEffect(() => {
    const id = setTimeout(() => {
      ScrollTrigger.refresh()
      if (hash) scrollTo(hash.slice(1), { offset: -88 })
    }, 80)
    return () => clearTimeout(id)
  }, [pathname, hash])
  return (
    <>
      <a href="#main" className="fixed left-4 top-3 z-[100] -translate-y-20 rounded-[3px] bg-cyan px-4 py-3 font-medium text-deep focus:translate-y-0">Skip to content</a>
      <NavigationBar />
      <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-cyan" initial={{ scaleX: 0, opacity: 0 }} animate={busy ? { scaleX: 0.7, opacity: 1 } : { scaleX: 1, opacity: 0 }} transition={{ duration: busy ? 1.2 : 0.3 }} />
      <motion.main id="main" tabIndex={-1} key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45, ease: 'easeOut' }} className="min-h-[70svh] overflow-x-clip outline-none">
        <Outlet />
      </motion.main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <Toasts />
      {/* Every fresh load shares the key "default", so fall back to the path to keep pages apart. */}
      <ScrollRestoration getKey={(l) => (l.key === 'default' ? l.pathname : l.key)} />
    </>
  )
}
