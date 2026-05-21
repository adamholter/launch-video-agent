import React from 'react';
import {ArrowRight, CheckCircle2, MousePointer2, Play, Rocket, Sparkles, Zap} from 'lucide-react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  spring,
  useCurrentFrame,
  useVideoConfig
} from 'remotion';
import type {AssetInput, LaunchVideoPlan} from '../types';

const fallbackPlan: LaunchVideoPlan = {
  productName: 'SignalKit',
  audience: 'product teams',
  goal: 'launch faster',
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
      title: 'Launch without the scramble',
      subtitle: 'Turn rough notes into a polished product story.',
      visualPrompt: 'Product launch workspace'
    },
    {
      title: 'Every proof point in motion',
      subtitle: 'Show the workflow, outcome, and reason to act.',
      visualPrompt: 'Feature cards and browser demo'
    },
    {
      title: 'Ready for launch day',
      subtitle: 'A clean demo video, rendered from a reusable template.',
      visualPrompt: 'Final call to action'
    }
  ]
};

export const LaunchVideo = ({plan = fallbackPlan, assets = []}: {plan?: LaunchVideoPlan; assets?: AssetInput[]}) => {
  const {durationInFrames} = useVideoConfig();
  const scenes = normalizeScenes(plan);
  const segment = Math.floor(durationInFrames / 3);

  return (
    <AbsoluteFill
      style={{
        background: '#f5f5f7',
        color: '#1d1d1f',
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol'",
        overflow: 'hidden'
      }}
    >
      <Background accent={plan.colorPalette.accent} />
      <Sequence from={0} durationInFrames={segment + 25}>
        <HeroScene plan={plan} scene={scenes[0]} asset={assets[0]} />
      </Sequence>
      <Sequence from={Math.max(0, segment - 5)} durationInFrames={segment + 35}>
        <DemoScene plan={plan} scenes={scenes} asset={assets[1] ?? assets[0]} />
      </Sequence>
      <Sequence from={Math.max(0, segment * 2 - 10)} durationInFrames={durationInFrames - segment * 2 + 10}>
        <ClosingScene plan={plan} scene={scenes[2]} asset={assets[2] ?? assets[0]} />
      </Sequence>
    </AbsoluteFill>
  );
};

function HeroScene({plan, scene, asset}: {plan: LaunchVideoPlan; scene: LaunchVideoPlan['scenes'][number]; asset?: AssetInput}) {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 24, stiffness: 90}});
  const titleOpacity = interpolate(frame, [0, 24], [0, 1], {extrapolateRight: 'clamp'});
  const mockupY = interpolate(frame, [20, 70], [70, 0], {easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp'});
  const compact = height > width;

  return (
    <AbsoluteFill style={{opacity: interpolate(frame, [0, 20, 220, 260], [0, 1, 1, 0], {extrapolateRight: 'clamp'})}}>
      <div
        style={{
          position: 'absolute',
          top: compact ? 92 : 105,
          left: compact ? 54 : 110,
          right: compact ? 54 : width * 0.48,
          transform: `translateY(${(1 - enter) * 38}px)`,
          opacity: titleOpacity
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 13, color: plan.colorPalette.accent, fontSize: compact ? 24 : 28, fontWeight: 800}}>
          <Rocket size={compact ? 28 : 32} strokeWidth={2.5} />
          {plan.productName}
        </div>
        <div style={{fontSize: compact ? 66 : 108, lineHeight: 0.92, fontWeight: 860, letterSpacing: '-0.04em', marginTop: 26}}>
          {scene.title}
        </div>
        <div style={{fontSize: compact ? 29 : 40, lineHeight: 1.18, color: '#5f6368', fontWeight: 520, letterSpacing: '-0.01em', marginTop: 30}}>
          {scene.subtitle}
        </div>
      </div>
      <BrowserMockup
        asset={asset}
        accent={plan.colorPalette.accent}
        x={compact ? 54 : width * 0.55}
        y={(compact ? height * 0.53 : 126) + mockupY}
        w={compact ? width - 108 : width * 0.37}
        h={compact ? height * 0.34 : height * 0.62}
      />
    </AbsoluteFill>
  );
}

function DemoScene({plan, scenes, asset}: {plan: LaunchVideoPlan; scenes: LaunchVideoPlan['scenes']; asset?: AssetInput}) {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const compact = height > width;
  const fade = interpolate(frame, [0, 30, 250, 300], [0, 1, 1, 0], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{opacity: fade}}>
      <div style={{position: 'absolute', top: compact ? 74 : 78, left: compact ? 46 : 100, right: compact ? 46 : 100}}>
        <div style={{fontSize: compact ? 44 : 70, fontWeight: 840, letterSpacing: '-0.035em', lineHeight: 0.98}}>A demo that feels built, not generated</div>
      </div>
      <BrowserMockup
        asset={asset}
        accent={plan.colorPalette.accent}
        x={compact ? 44 : 100}
        y={compact ? 235 : 235}
        w={compact ? width - 88 : width * 0.54}
        h={compact ? height * 0.31 : height * 0.48}
      />
      <div
        style={{
          position: 'absolute',
          right: compact ? 44 : 105,
          left: compact ? 44 : width * 0.68,
          top: compact ? height * 0.6 : 245,
          display: 'flex',
          flexDirection: 'column',
          gap: compact ? 18 : 26
        }}
      >
        {scenes.slice(0, 3).map((scene, index) => (
          <FeatureCard key={scene.title} index={index} title={scene.title} body={scene.subtitle} accent={plan.colorPalette.accent} />
        ))}
      </div>
    </AbsoluteFill>
  );
}

function ClosingScene({plan, scene, asset}: {plan: LaunchVideoPlan; scene: LaunchVideoPlan['scenes'][number]; asset?: AssetInput}) {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const compact = height > width;
  const scale = spring({frame, fps, config: {damping: 19, stiffness: 80}});
  const imageOpacity = interpolate(frame, [20, 55], [0, 1], {extrapolateRight: 'clamp'});

  return (
    <AbsoluteFill style={{opacity: interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'})}}>
      <div
        style={{
          position: 'absolute',
          inset: compact ? '80px 44px auto' : '90px 140px auto',
          textAlign: 'center',
          transform: `scale(${0.94 + scale * 0.06})`
        }}
      >
        <div style={{fontSize: compact ? 70 : 118, fontWeight: 880, lineHeight: 0.92, letterSpacing: '-0.045em'}}>{scene.title}</div>
        <div style={{fontSize: compact ? 28 : 39, lineHeight: 1.22, color: '#60646c', margin: '30px auto 0', maxWidth: 980}}>{scene.subtitle}</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: compact ? 105 : 108,
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          padding: compact ? '18px 24px' : '22px 34px',
          borderRadius: 999,
          background: 'rgba(255,255,255,0.82)',
          border: '1px solid rgba(0,0,0,0.08)',
          boxShadow: '0 28px 70px rgba(0,0,0,0.10)',
          backdropFilter: 'blur(20px)',
          fontSize: compact ? 24 : 30,
          fontWeight: 800
        }}
      >
        <Sparkles color={plan.colorPalette.accent} size={compact ? 28 : 34} />
        Render the launch cut
        <ArrowRight color={plan.colorPalette.accent} size={compact ? 28 : 34} />
      </div>
      {asset?.mimeType.startsWith('image/') ? (
        <Img
          src={asset.url}
          style={{
            position: 'absolute',
            left: compact ? 74 : width * 0.34,
            right: compact ? 74 : width * 0.34,
            top: compact ? height * 0.43 : height * 0.48,
            height: compact ? height * 0.24 : height * 0.24,
            objectFit: 'cover',
            borderRadius: 30,
            opacity: imageOpacity,
            boxShadow: '0 22px 60px rgba(0,0,0,.14)'
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
}

function BrowserMockup({
  asset,
  accent,
  x,
  y,
  w,
  h
}: {
  asset?: AssetInput;
  accent: string;
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  const frame = useCurrentFrame();
  const cursorX = interpolate(frame, [45, 130, 210], [w * 0.74, w * 0.46, w * 0.58], {extrapolateRight: 'clamp'});
  const cursorY = interpolate(frame, [45, 130, 210], [h * 0.31, h * 0.52, h * 0.4], {extrapolateRight: 'clamp'});

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 34,
        background: 'rgba(255,255,255,0.74)',
        border: '1px solid rgba(0,0,0,0.08)',
        boxShadow: '0 35px 90px rgba(0,0,0,0.14)',
        overflow: 'hidden',
        backdropFilter: 'blur(24px)'
      }}
    >
      <div style={{height: 58, display: 'flex', alignItems: 'center', gap: 10, padding: '0 24px', borderBottom: '1px solid rgba(0,0,0,0.06)'}}>
        <span style={{width: 13, height: 13, borderRadius: 20, background: '#ff5f57'}} />
        <span style={{width: 13, height: 13, borderRadius: 20, background: '#ffbd2e'}} />
        <span style={{width: 13, height: 13, borderRadius: 20, background: '#28c840'}} />
        <div style={{marginLeft: 18, height: 28, flex: 1, borderRadius: 999, background: '#f1f2f4'}} />
      </div>
      {asset?.mimeType.startsWith('image/') ? (
        <Img src={asset.url} style={{width: '100%', height: h - 58, objectFit: 'cover'}} />
      ) : (
        <div style={{height: h - 58, padding: 34, background: 'linear-gradient(135deg, #ffffff 0%, #edf3ff 100%)'}}>
          <div style={{height: 28, width: '42%', borderRadius: 16, background: '#1d1d1f', marginBottom: 24}} />
          <div style={{height: 16, width: '78%', borderRadius: 16, background: '#ccd4df', marginBottom: 12}} />
          <div style={{height: 16, width: '64%', borderRadius: 16, background: '#dbe1e8', marginBottom: 34}} />
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18}}>
            {[0, 1, 2, 3].map((item) => (
              <div key={item} style={{height: 110, borderRadius: 22, background: item === 0 ? accent : '#ffffff', boxShadow: '0 12px 36px rgba(0,0,0,.08)'}} />
            ))}
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: cursorX, top: cursorY, filter: 'drop-shadow(0 10px 20px rgba(0,0,0,.22))'}}>
        <MousePointer2 size={40} fill="#1d1d1f" color="#1d1d1f" />
      </div>
    </div>
  );
}

function FeatureCard({index, title, body, accent}: {index: number; title: string; body: string; accent: string}) {
  const frame = useCurrentFrame();
  const delay = 40 + index * 28;
  const opacity = interpolate(frame, [delay, delay + 22], [0, 1], {extrapolateRight: 'clamp'});
  const y = interpolate(frame, [delay, delay + 30], [34, 0], {easing: Easing.out(Easing.cubic), extrapolateRight: 'clamp'});
  const icons = [Zap, Play, CheckCircle2];
  const Icon = icons[index] ?? CheckCircle2;

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${y}px)`,
        display: 'grid',
        gridTemplateColumns: '58px 1fr',
        gap: 18,
        alignItems: 'center',
        padding: 22,
        borderRadius: 28,
        background: 'rgba(255,255,255,.78)',
        border: '1px solid rgba(0,0,0,.07)',
        boxShadow: '0 22px 50px rgba(0,0,0,.08)',
        backdropFilter: 'blur(18px)'
      }}
    >
      <div style={{width: 58, height: 58, borderRadius: 18, background: `${accent}18`, display: 'grid', placeItems: 'center'}}>
        <Icon color={accent} size={31} strokeWidth={2.4} />
      </div>
      <div>
        <div style={{fontSize: 25, lineHeight: 1.05, fontWeight: 820, letterSpacing: '-0.02em'}}>{title}</div>
        <div style={{fontSize: 17, lineHeight: 1.3, color: '#696f78', marginTop: 7}}>{body}</div>
      </div>
    </div>
  );
}

function Background({accent}: {accent: string}) {
  return (
    <>
      <div
        style={{
          position: 'absolute',
          width: 920,
          height: 920,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}22 0%, rgba(255,255,255,0) 62%)`,
          filter: 'blur(58px)',
          top: -230,
          right: -140
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,0,0,0.055) 0%, rgba(255,255,255,0) 58%)',
          filter: 'blur(70px)',
          left: -180,
          bottom: -210
        }}
      />
    </>
  );
}

function normalizeScenes(plan: LaunchVideoPlan) {
  const scenes = [...plan.scenes];
  while (scenes.length < 3) {
    scenes.push(fallbackPlan.scenes[scenes.length]);
  }
  return scenes.slice(0, 3);
}
