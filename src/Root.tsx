import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import {ReelProps} from './types';
import {Transformation, TransformationProps, transformationFrames} from './Transformation';

const defaults: ReelProps = {video: '', words: [], overlays: [], durationInSeconds: 5};
const tDefaults: TransformationProps = {scenes: [], handle: '@handle'};
export const Root: React.FC = () => (<>
  <Composition id="Reel" component={Reel} width={1080} height={1920} fps={30} durationInFrames={150}
    defaultProps={defaults}
    calculateMetadata={({props}) => ({durationInFrames: Math.max(1, Math.ceil(props.durationInSeconds * 30))})} />
  <Composition id="Transformation" component={Transformation} width={1080} height={1920} fps={30} durationInFrames={150}
    defaultProps={tDefaults}
    calculateMetadata={({props}) => ({durationInFrames: Math.max(1, transformationFrames(props))})} />
</>);
