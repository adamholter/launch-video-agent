import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderLaunchVideo} from './render';
import type {LaunchVideoPlan} from '../src/types';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rendersDir = path.join(root, 'renders');

const samplePlan: LaunchVideoPlan = {
  productName: 'LaunchFlow',
  audience: 'product teams',
  goal: 'turn a messy launch brief into a polished launch video',
  tone: 'crisp',
  aspectRatio: '16:9',
  durationSeconds: 24,
  colorPalette: {
    background: '#f5f5f7',
    foreground: '#1d1d1f',
    accent: '#0066cc',
    muted: '#86868b'
  },
  scenes: [
    {
      title: 'LaunchFlow is ready',
      subtitle: 'LaunchFlow turns a messy product launch brief into a professional launch demo.',
      visualPrompt: 'Product launch hero scene'
    },
    {
      title: 'Shape the story',
      subtitle: 'Use real screenshots and a tight structure instead of vague AI montage output.',
      visualPrompt: 'Product screenshot workflow'
    },
    {
      title: 'Render the launch cut',
      subtitle: 'A reusable Remotion template keeps the output clean and fast to adapt.',
      visualPrompt: 'Launch CTA and export screen'
    }
  ]
};

await fs.mkdir(rendersDir, {recursive: true});
const jobId = 'sample-launch-video';

await renderLaunchVideo(jobId, samplePlan, [], (progress) => {
  const percent = Math.round(progress * 100);
  process.stdout.write(`\\rRendering ${percent}%`);
});

process.stdout.write('\n');
console.log(`Saved ${path.join(rendersDir, `${jobId}.mp4`)}`);
