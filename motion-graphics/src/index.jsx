import React from 'react';
import { registerRoot, Composition } from 'remotion';
import { Reel } from './Reel.jsx';
import reel from '../reel.json';

registerRoot(() => (
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={Math.round(reel.seconds * 30)} defaultProps={reel}
    calculateMetadata={({ props }) => ({ durationInFrames: Math.round(props.seconds * 30) })} />
));
