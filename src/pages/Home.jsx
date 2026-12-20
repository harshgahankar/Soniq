import { lazy, Suspense, useState } from 'react'
import { FrequencyDial } from '../components/animation/FrequencyDial'
import { Preloader } from '../components/animation/Preloader'
import { SceneBoundary } from '../components/products/ProductViewer'
import { StageFallback } from '../components/products/StageFallback'
import { Meta } from '../components/ui/Meta'
import { BatteryExperience } from '../sections/BatteryExperience'
import { ColorConfigurator } from '../sections/ColorConfigurator'
import { FinalCTA } from '../sections/FinalCTA'
import { Hero } from '../sections/Hero'
import { HomeComparison } from '../sections/HomeComparison'
import { NoiseCancellation } from '../sections/NoiseCancellation'
import { ProductAnatomy } from '../sections/ProductAnatomy'
import { ProductCollection } from '../sections/ProductCollection'
import { ProductReveal } from '../sections/ProductReveal'
import { SoundExperience } from '../sections/SoundExperience'
import { Specifications } from '../sections/Specifications'
import { useLoad } from '../store/uiStore'
import { hasWebGL } from '../utils/device'

const HomeStage = lazy(() =>
  import('../three/HomeStage').then((m) => {
    useLoad.getState().set({ code: 1 })
    return m
  }),
)

export default function Home() {
  const [webgl] = useState(hasWebGL)
  return (
    <>
      <Meta description="SONIQ X1: wireless over-ear headphones with adaptive noise cancellation and 40 hours of listening. Precision engineered. Emotionally tuned." />
      <Preloader />
      {/* Ambient light behind the product */}
      <div aria-hidden="true" className="atmosphere pointer-events-none fixed inset-0 z-0" />
      {webgl ? (
        <SceneBoundary fallback={<StageFallback />}><Suspense fallback={null}><HomeStage /></Suspense></SceneBoundary>
      ) : <StageFallback />}
      <FrequencyDial />
      <Hero />
      <ProductReveal />
      <SoundExperience />
      <NoiseCancellation />
      <ProductAnatomy />
      <ColorConfigurator />
      <Specifications />
      <BatteryExperience />
      <ProductCollection />
      <HomeComparison />
      <FinalCTA />
    </>
  )
}
