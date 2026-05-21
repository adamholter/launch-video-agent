import React, {useEffect, useMemo, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {Player} from '@remotion/player';
import {LaunchVideo} from './remotion/LaunchVideo';
import type {RenderJob} from './types';
import './styles.css';

const initialPlan = {
  productName: 'SignalKit',
  audience: 'product teams',
  goal: 'turn a launch brief into a finished product video',
  tone: 'crisp' as const,
  aspectRatio: '16:9' as const,
  durationSeconds: 24,
  colorPalette: {
    background: '#f5f5f7',
    foreground: '#1d1d1f',
    accent: '#0066cc',
    muted: '#86868b'
  },
  scenes: [
    {
      title: 'Launch without the scramble',
      subtitle: 'A polished video from one tight product brief.',
      visualPrompt: 'Product launch workspace'
    },
    {
      title: 'Shape the story',
      subtitle: 'The agent turns features into buyer-facing moments.',
      visualPrompt: 'Storyboard and product screenshots'
    },
    {
      title: 'Render and share',
      subtitle: 'A Remotion template keeps the output consistent.',
      visualPrompt: 'Video export timeline'
    }
  ]
};

function App() {
  const [job, setJob] = useState<RenderJob | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!job || ['complete', 'failed'].includes(job.status)) return;
    const id = window.setInterval(async () => {
      const response = await fetch(`/api/jobs/${job.id}`);
      if (response.ok) setJob(await response.json());
    }, 1200);
    return () => window.clearInterval(id);
  }, [job]);

  const previewPlan = useMemo(() => job?.plan ?? initialPlan, [job]);
  const dimensions = previewPlan.aspectRatio === '9:16' ? {w: 360, h: 640} : previewPlan.aspectRatio === '1:1' ? {w: 520, h: 520} : {w: 640, h: 360};

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/jobs', {method: 'POST', body: form});
      if (!response.ok) throw new Error(await response.text());
      const {jobId} = (await response.json()) as {jobId: string};
      setJob({id: jobId, status: 'queued', progress: 0, message: 'Queued'});
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : String(submitError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main>
      <section className="workbench">
        <form className="panel" onSubmit={submit}>
          <div>
            <h1>Launch video agent</h1>
            <p>Describe the product, add assets, and render a template-backed Remotion video.</p>
          </div>

          <label>
            Product name
            <input name="productName" placeholder="SignalKit" required />
          </label>

          <div className="grid">
            <label>
              Audience
              <input name="audience" placeholder="B2B product teams" />
            </label>
            <label>
              Format
              <select name="aspectRatio" defaultValue="16:9">
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
                <option value="1:1">1:1</option>
              </select>
            </label>
          </div>

          <label>
            Goal
            <input name="goal" placeholder="Announce the launch and drive demo requests" />
          </label>

          <label>
            What should the video say?
            <textarea
              name="brief"
              rows={8}
              placeholder="We are launching a tool that turns scattered launch notes into a clean positioning brief, sales page, and short video. It should feel confident, useful, and not overproduced."
              required
            />
          </label>

          <label>
            Assets
            <input name="assets" type="file" multiple accept="image/*,video/*" />
          </label>

          <button disabled={isSubmitting || (job?.status === 'planning' || job?.status === 'rendering' || job?.status === 'queued')}>
            {isSubmitting ? 'Starting...' : 'Generate video'}
          </button>
          {error ? <div className="error">{error}</div> : null}
        </form>

        <aside className="preview">
          <div className="previewHeader">
            <div>
              <span>Template preview</span>
              <strong>{previewPlan.productName}</strong>
            </div>
            <div className={`status ${job?.status ?? 'idle'}`}>{job?.status ?? 'idle'}</div>
          </div>

          <div className="playerShell">
            <Player
              component={LaunchVideo}
              inputProps={{plan: previewPlan, assets: []}}
              durationInFrames={previewPlan.durationSeconds * 30}
              fps={30}
              compositionWidth={previewPlan.aspectRatio === '9:16' ? 1080 : previewPlan.aspectRatio === '1:1' ? 1080 : 1920}
              compositionHeight={previewPlan.aspectRatio === '9:16' ? 1920 : previewPlan.aspectRatio === '1:1' ? 1080 : 1080}
              style={{width: dimensions.w, height: dimensions.h, maxWidth: '100%'}}
              controls
              loop
            />
          </div>

          <div className="jobBlock">
            <div className="progressTrack">
              <div style={{width: `${Math.round((job?.progress ?? 0) * 100)}%`}} />
            </div>
            <div className="jobMessage">{job?.message ?? 'Ready for a brief.'}</div>
            {job?.plan ? (
              <div className="sceneList">
                {job.plan.scenes.map((scene) => (
                  <div key={scene.title}>
                    <strong>{scene.title}</strong>
                    <span>{scene.subtitle}</span>
                  </div>
                ))}
              </div>
            ) : null}
            {job?.outputUrl ? (
              <video className="result" controls src={job.outputUrl} />
            ) : null}
            {job?.error ? <div className="error">{job.error}</div> : null}
          </div>
        </aside>
      </section>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
