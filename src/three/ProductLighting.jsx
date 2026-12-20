import { Environment, Lightformer } from '@react-three/drei'

// A studio rig built from soft boxes. No HDR files are fetched.
export const LIGHTING = {
  studio: { name: 'Studio', key: 5, top: 9, left: 5, side: 1.5, rim: 7, cyan: 0, violet: 0, fill: 0.9, keyColor: '#ffffff', sun: 2.2 },
  neon: { name: 'Neon', key: 1.2, top: 4, left: 0.8, side: 0.4, rim: 0, cyan: 20, violet: 22, fill: 0.2, keyColor: '#dfe6ff', sun: 0.8 },
  dusk: { name: 'Dusk', key: 4.5, top: 4, left: 1, side: 0.8, rim: 3, cyan: 0, violet: 8, fill: 0.4, keyColor: '#ffb27d', sun: 2 },
  // House look for the homepage story: studio softness with restrained colour on the rim.
  hero: { name: 'Hero', key: 3.6, top: 9, left: 2.4, side: 0.9, rim: 2, cyan: 13, violet: 10, fill: 0.45, keyColor: '#f4f6ff', sun: 1.6 },
}

export function ProductLighting({ preset = 'studio', shadows = true, resolution = 256 }) {
  const l = LIGHTING[preset]
  return (
    <>
      <Environment key={preset} resolution={resolution} frames={1}>
        <color attach="background" args={['#020203']} />
        {/* Overhead strip gives the band its long highlight */}
        <Lightformer form="rect" intensity={l.top} position={[0, 7, 1]} rotation-x={Math.PI / 2} scale={[9, 2.4, 1]} color="#ffffff" />
        {/* Key box, front right */}
        <Lightformer form="rect" intensity={l.key} position={[5, 2.5, 6]} scale={[3.2, 6, 1]} target={[0, 0, 0]} color={l.keyColor} />
        {/* Narrow fill, front left */}
        <Lightformer form="rect" intensity={l.left} position={[-6, 1, 4.5]} scale={[1.2, 7, 1]} target={[0, 0, 0]} color="#ffffff" />
        {/* Broad low fill keeps blacks readable */}
        <Lightformer form="rect" intensity={l.fill} position={[0, -1, 9]} scale={[14, 8, 1]} target={[0, 0, 0]} color="#c9cfe0" />
        {/* Side panels put a soft gradient across the cup faces */}
        {[1, -1].map((x) => <Lightformer key={x} form="rect" intensity={l.side} position={[x * 9, 2.5, 1.5]} scale={[5, 5, 1]} target={[0, 0, 0]} color="#ffffff" />)}
        {l.rim > 0 && [1, -1].map((x) => <Lightformer key={x} form="rect" intensity={l.rim} position={[x * 6, 1, -5]} scale={[1.1, 8, 1]} target={[0, 0, 0]} color="#ffffff" />)}
        {/* Coloured rims from behind */}
        {l.cyan > 0 && <Lightformer form="rect" intensity={l.cyan} position={[7, 1, -4]} scale={[1.4, 8, 1]} target={[0, 0, 0]} color="#00f5d4" />}
        {l.violet > 0 && <Lightformer form="rect" intensity={l.violet} position={[-7, 0, -4]} scale={[2, 8, 1]} target={[0, 0, 0]} color="#8b5cf6" />}
        <Lightformer form="rect" intensity={0.8} position={[0, 3, -8]} scale={[8, 1.2, 1]} target={[0, 0, 0]} color="#ffffff" />
      </Environment>
      <directionalLight
        position={[3.5, 6, 5]}
        intensity={l.sun}
        color={l.keyColor}
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={5}
      >
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.1, 22]} />
      </directionalLight>
    </>
  )
}
