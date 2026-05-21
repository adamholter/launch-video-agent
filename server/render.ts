import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia} from '@remotion/renderer';
import type {AssetInput, LaunchVideoPlan} from '../src/types';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let bundledEntry: string | null = null;

export async function renderLaunchVideo(jobId: string, plan: LaunchVideoPlan, assets: AssetInput[], onProgress: (progress: number) => void) {
  const entryPoint = path.join(root, 'src/remotion/index.ts');
  bundledEntry ??= await bundle({
    entryPoint,
    webpackOverride: (config) => config
  });

  const compositions = await getCompositions(bundledEntry, {
    inputProps: {plan, assets}
  });
  const composition = compositions.find((item) => item.id === 'LaunchVideo');
  if (!composition) throw new Error('LaunchVideo composition was not found.');

  const outputPath = path.join(root, 'renders', `${jobId}.mp4`);
  await renderMedia({
    composition,
    serveUrl: bundledEntry,
    codec: 'h264',
    outputLocation: outputPath,
    inputProps: {plan, assets},
    concurrency: 1,
    chromiumOptions: {
      gl: 'angle'
    },
    onProgress: ({progress}) => onProgress(progress)
  });
  return outputPath;
}
