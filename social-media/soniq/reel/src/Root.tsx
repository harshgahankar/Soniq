import React from 'react'
import { Composition } from 'remotion'
import { Cover, SoniqReel } from './SoniqReel'

export const Root: React.FC = () => (
  <>
    <Composition id="SoniqReel" component={SoniqReel} width={1080} height={1920} fps={60} durationInFrames={2100} defaultProps={{ sound: true }} />
    <Composition id="Cover" component={Cover} width={1080} height={1920} fps={60} durationInFrames={2100} />
  </>
)
