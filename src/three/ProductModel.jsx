import { CarryingCase, ChargingCable, Earbuds, HeadphoneStand } from './AccessoryModels'
import { CushionPair, HeadphoneModel } from './HeadphoneModel'

// Each entry centres its model and normalises it to about four units tall.
const MODELS = {
  x1: (p) => <group position-y={-0.82}><HeadphoneModel variant="x1" {...p} /></group>,
  'x1-pro': (p) => <group position-y={-0.82}><HeadphoneModel variant="x1-pro" {...p} /></group>,
  studio: (p) => <group position-y={-0.82}><HeadphoneModel variant="studio" {...p} /></group>,
  air: ({ materials }) => <Earbuds materials={materials} scale={1.35} position-y={0.1} />,
  'carrying-case': ({ materials }) => <CarryingCase materials={materials} />,
  'charging-cable': ({ materials }) => <ChargingCable materials={materials} scale={1.12} position-y={0.35} />,
  'ear-cushions': ({ materials }) => <CushionPair materials={materials} scale={1.35} />,
  'headphone-stand': ({ materials }) => <HeadphoneStand materials={materials} scale={1.05} position-y={0.1} />,
}

export function ProductModel({ slug, ...props }) {
  return MODELS[slug](props)
}
