import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {v4 as uuid} from 'uuid';
import {createServer as createViteServer} from 'vite';
import type {AssetInput, RenderJob} from '../src/types';
import {createPlan} from './planner';
import {renderLaunchVideo} from './render';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const uploadDir = path.join(root, 'uploads');
const renderDir = path.join(root, 'renders');
await fs.mkdir(uploadDir, {recursive: true});
await fs.mkdir(renderDir, {recursive: true});

const app = express();
const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 60 * 1024 * 1024,
    files: 8
  }
});
const jobs = new Map<string, RenderJob>();
let active = Promise.resolve();

app.use(express.json({limit: '1mb'}));
app.use('/uploads', express.static(uploadDir, {maxAge: '1h'}));
app.use('/renders', express.static(renderDir, {maxAge: '1h'}));

app.post('/api/jobs', upload.array('assets', 8), async (req, res) => {
  const jobId = uuid();
  const files = (req.files ?? []) as Express.Multer.File[];
  const assets: AssetInput[] = files.map((file) => ({
    id: uuid(),
    name: file.originalname,
    mimeType: file.mimetype,
    url: `/uploads/${path.basename(file.path)}`
  }));
  const fields = {
    brief: String(req.body.brief ?? ''),
    productName: String(req.body.productName ?? ''),
    audience: String(req.body.audience ?? ''),
    goal: String(req.body.goal ?? ''),
    aspectRatio: ['16:9', '9:16', '1:1'].includes(req.body.aspectRatio) ? req.body.aspectRatio : '16:9'
  } as const;

  jobs.set(jobId, {
    id: jobId,
    status: 'queued',
    progress: 0,
    message: 'Waiting for the render worker.'
  });
  active = active.then(() => processJob(jobId, fields, assets)).catch((error) => {
    console.error(error);
  });
  res.json({jobId});
});

app.get('/api/jobs/:id', (req, res) => {
  const job = jobs.get(req.params.id);
  if (!job) return res.status(404).json({error: 'Job not found'});
  res.json(job);
});

async function processJob(
  jobId: string,
  fields: {brief: string; productName: string; audience: string; goal: string; aspectRatio: '16:9' | '9:16' | '1:1'},
  assets: AssetInput[]
) {
  const job = jobs.get(jobId);
  if (!job) return;
  try {
    updateJob(jobId, {status: 'planning', progress: 0.05, message: 'Expanding the brief into a launch video plan.'});
    const plan = await createPlan({...fields, assets});
    updateJob(jobId, {plan, status: 'rendering', progress: 0.12, message: 'Rendering the Remotion template.'});
    await renderLaunchVideo(jobId, plan, assets, (progress) => {
      updateJob(jobId, {progress: 0.12 + progress * 0.86, message: `Rendering ${Math.round(progress * 100)}%`});
    });
    updateJob(jobId, {
      status: 'complete',
      progress: 1,
      message: 'Render complete.',
      outputUrl: `/renders/${jobId}.mp4`
    });
  } catch (error) {
    updateJob(jobId, {
      status: 'failed',
      progress: 1,
      message: 'Render failed.',
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

function updateJob(jobId: string, patch: Partial<RenderJob>) {
  const current = jobs.get(jobId);
  if (!current) return;
  jobs.set(jobId, {...current, ...patch});
}

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(root, 'dist')));
  app.get('*', (_req, res) => res.sendFile(path.join(root, 'dist/index.html')));
} else {
  const vite = await createViteServer({
    root,
    server: {middlewareMode: true},
    appType: 'spa'
  });
  app.use(vite.middlewares);
}

const port = Number(process.env.PORT ?? 5178);
app.listen(port, process.env.HOST ?? '127.0.0.1', () => {
  console.log(`Product Launch Video Agent running at http://localhost:${port}`);
});
