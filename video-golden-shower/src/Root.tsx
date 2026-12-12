import React from 'react';
import {Composition} from 'remotion';
import {Main, totalSeconds} from './Video';
export const Root: React.FC = () => (
  <Composition id="GoldenShower" component={Main} durationInFrames={Math.round(totalSeconds() * 30)} fps={30} width={1920} height={1080} />
);
