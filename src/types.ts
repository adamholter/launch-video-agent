export type AssetInput = {
  id: string;
  name: string;
  url: string;
  mimeType: string;
};

export type LaunchVideoPlan = {
  productName: string;
  audience: string;
  goal: string;
  tone: 'crisp' | 'cinematic' | 'technical' | 'warm' | 'bold';
  aspectRatio: '16:9' | '9:16' | '1:1';
  durationSeconds: number;
  colorPalette: {
    background: string;
    foreground: string;
    accent: string;
    muted: string;
  };
  scenes: Array<{
    title: string;
    subtitle: string;
    visualPrompt: string;
    assetId?: string;
  }>;
};

export type RenderJob = {
  id: string;
  status: 'queued' | 'planning' | 'rendering' | 'complete' | 'failed';
  progress: number;
  message: string;
  outputUrl?: string;
  error?: string;
  plan?: LaunchVideoPlan;
};
