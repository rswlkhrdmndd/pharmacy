import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {content} from './content';

const FPS = 30;

export const Root: React.FC = () => {
  const t = content.timing;
  return (
    <Composition
      id="Reel"
      component={Video}
      durationInFrames={Math.round((t.hook + 3 * t.mistake + t.cta) * FPS)}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{content}}
    />
  );
};
