import { createBrowserRouter, RouterProvider, useRouteError } from 'react-router-dom'
import { MotionConfig } from 'motion/react'
import { Layout } from './components/layout/Layout'
import { PrimaryButton } from './components/ui/Buttons'
import { LoadingState } from './components/ui/States'

// Each page is its own chunk; navigation waits for it, so there is no flash of an empty page.
const page = (load) => async () => ({ Component: (await load()).default })

function RouteError() {
  console.error(useRouteError())
  return (
    <div className="wrap flex min-h-svh flex-col items-start justify-center">
      <h1 className="h1">We lost the signal.</h1>
      <p className="lead mt-5 max-w-[46ch]">This page could not load. Check your connection and try again.</p>
      <PrimaryButton className="mt-8" onClick={() => location.reload()}>Reload page</PrimaryButton>
    </div>
  )
}

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <LoadingState className="min-h-svh" />,
    children: [
      { index: true, lazy: page(() => import('./pages/Home')) },
      { path: 'shop', lazy: page(() => import('./pages/Shop')) },
      { path: 'product/:slug', lazy: page(() => import('./pages/ProductDetails')) },
      { path: 'configurator', lazy: page(() => import('./pages/Configurator')) },
      { path: 'technology', lazy: page(() => import('./pages/Technology')) },
      { path: 'compare', lazy: page(() => import('./pages/Compare')) },
      { path: 'about', lazy: page(() => import('./pages/About')) },
      { path: 'support', lazy: page(() => import('./pages/Support')) },
      { path: 'cart', lazy: page(() => import('./pages/Cart')) },
      { path: 'checkout', lazy: page(() => import('./pages/Checkout')) },
      { path: 'order-confirmation', lazy: page(() => import('./pages/OrderConfirmation')) },
      { path: 'wishlist', lazy: page(() => import('./pages/Wishlist')) },
      { path: '*', lazy: page(() => import('./pages/NotFound')) },
    ],
  },
])

export default function App() {
  return <MotionConfig reducedMotion="user"><RouterProvider router={router} /></MotionConfig>
}
