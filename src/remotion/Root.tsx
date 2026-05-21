import React from 'react';
import {Composition} from 'remotion';
import {LaunchVideo} from './LaunchVideo';
import type {AssetInput, LaunchVideoPlan} from '../types';
import './video.css';

const defaultProps: {plan: LaunchVideoPlan; assets: AssetInput[]} = {
  plan: {
    productName: 'SignalKit',
    audience: 'product teams',
    goal: 'announce a faster launch workflow',
    tone: 'crisp',
    aspectRatio: '16:9',
    durationSeconds: 24,
    colorPalette: {
      background: '#101820',
      foreground: '#f7f4ed',
      accent: '#45d0aa',
      muted: '#4d5c68'
    },
    scenes: [
      {
        title: 'Launch without the scramble',
        subtitle: 'A polished product story from one tight brief.',
        visualPrompt: 'SaaS product launch workspace'
      },
      {
        title: 'Message, proof, motion',
        subtitle: 'Every scene is structured for a clear buyer takeaway.',
        visualPrompt: 'Storyboard cards and product screenshots'
      },
      {
        title: 'Ready to render',
        subtitle: 'Templates keep the work consistent without flattening the idea.',
        visualPrompt: 'Export timeline and video preview'
      }
    ]
  },
  assets: []
};

export const RemotionRoot = () => {
  return (
    <Composition
      id="LaunchVideo"
      component={LaunchVideo}
      durationInFrames={720}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={defaultProps}
      calculateMetadata={({props}) => {
        const typedProps = props as Partial<typeof defaultProps>;
        const plan = typedProps.plan ?? defaultProps.plan;
        const [w, h] = plan.aspectRatio === '9:16' ? [1080, 1920] : plan.aspectRatio === '1:1' ? [1080, 1080] : [1920, 1080];
        return {
          durationInFrames: Math.max(12, Math.min(45, plan.durationSeconds)) * 30,
          width: w,
          height: h
        };
      }}
    />
  );
};
