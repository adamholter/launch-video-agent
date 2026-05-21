import type {AssetInput, LaunchVideoPlan} from '../src/types';

const SYSTEM_PROMPT = `You are a senior product launch video strategist and Remotion template director.

Convert a loose user brief and asset list into one tight JSON plan for a launch video template.

Rules:
- Return JSON only. No markdown.
- Use concrete, buyer-facing language. Avoid generic hype, filler, and invented metrics.
- Prefer 3 to 5 scenes.
- Each scene title should be short enough for video: 3 to 8 words.
- Each subtitle should be one sentence, under 90 characters when possible.
- Use uploaded assets intentionally when relevant by setting assetId.
- Keep duration between 18 and 36 seconds unless the user explicitly asks otherwise.
- Choose a restrained palette that fits the product category and keeps text readable.
- Default toward polished product-demo aesthetics: light stage, crisp type, browser or app mockups, feature moments, and a clear launch CTA.
- The plan must fit a template-rendered video, not a custom film shoot.`;

export async function createPlan({
  brief,
  productName,
  audience,
  goal,
  aspectRatio,
  assets
}: {
  brief: string;
  productName: string;
  audience: string;
  goal: string;
  aspectRatio: LaunchVideoPlan['aspectRatio'];
  assets: AssetInput[];
}): Promise<LaunchVideoPlan> {
  const fallback = fallbackPlan({brief, productName, audience, goal, aspectRatio, assets});
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return fallback;

  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'http://localhost:5178',
      'X-Title': 'Product Launch Video Agent'
    },
    body: JSON.stringify({
      model: process.env.OPENROUTER_MODEL ?? 'google/gemini-3.1-pro-preview',
      temperature: 0.55,
      response_format: {type: 'json_object'},
      messages: [
        {role: 'system', content: SYSTEM_PROMPT},
        {
          role: 'user',
          content: JSON.stringify({
            productName,
            audience,
            goal,
            aspectRatio,
            brief,
            assets: assets.map(({id, name, mimeType}) => ({id, name, mimeType}))
          })
        }
      ]
    })
  });

  if (!response.ok) {
    console.warn(`OpenRouter planning failed: ${response.status} ${await response.text()}`);
    return fallback;
  }

  const json = (await response.json()) as {choices?: Array<{message?: {content?: string}}>} ;
  const content = json.choices?.[0]?.message?.content;
  if (!content) return fallback;

  try {
    return normalizePlan(JSON.parse(content), fallback);
  } catch (error) {
    console.warn('Could not parse OpenRouter plan, using fallback.', error);
    return fallback;
  }
}

function fallbackPlan({
  brief,
  productName,
  audience,
  goal,
  aspectRatio,
  assets
}: {
  brief: string;
  productName: string;
  audience: string;
  goal: string;
  aspectRatio: LaunchVideoPlan['aspectRatio'];
  assets: AssetInput[];
}): LaunchVideoPlan {
  const name = productName || 'New Product';
  return {
    productName: name,
    audience: audience || 'product teams',
    goal: goal || 'launch the product',
    tone: 'crisp',
    aspectRatio,
    durationSeconds: 24,
    colorPalette: {
      background: '#f5f5f7',
      foreground: '#1d1d1f',
      accent: '#0066cc',
      muted: '#86868b'
    },
    scenes: [
      {
        title: `${name} is ready`,
        subtitle: trimLine(brief || `A clearer way for ${audience || 'teams'} to move faster.`),
        visualPrompt: 'Product launch opening',
        assetId: assets[0]?.id
      },
      {
        title: 'Built around the real work',
        subtitle: trimLine(goal || 'Show the workflow, proof, and product value in one story.'),
        visualPrompt: 'Product workflow and customer value',
        assetId: assets[1]?.id ?? assets[0]?.id
      },
      {
        title: 'Launch with momentum',
        subtitle: 'A concise video that gives the audience a reason to act.',
        visualPrompt: 'Call to action and product reveal',
        assetId: assets[2]?.id ?? assets[0]?.id
      }
    ]
  };
}

function normalizePlan(input: Partial<LaunchVideoPlan>, fallback: LaunchVideoPlan): LaunchVideoPlan {
  return {
    productName: safeString(input.productName, fallback.productName),
    audience: safeString(input.audience, fallback.audience),
    goal: safeString(input.goal, fallback.goal),
    tone: ['crisp', 'cinematic', 'technical', 'warm', 'bold'].includes(input.tone ?? '') ? input.tone! : fallback.tone,
    aspectRatio: ['16:9', '9:16', '1:1'].includes(input.aspectRatio ?? '') ? input.aspectRatio! : fallback.aspectRatio,
    durationSeconds: clamp(Number(input.durationSeconds) || fallback.durationSeconds, 18, 36),
    colorPalette: {
      background: safeColor(input.colorPalette?.background, fallback.colorPalette.background),
      foreground: safeColor(input.colorPalette?.foreground, fallback.colorPalette.foreground),
      accent: safeColor(input.colorPalette?.accent, fallback.colorPalette.accent),
      muted: safeColor(input.colorPalette?.muted, fallback.colorPalette.muted)
    },
    scenes: (Array.isArray(input.scenes) ? input.scenes : fallback.scenes).slice(0, 5).map((scene, index) => ({
      title: safeString(scene.title, fallback.scenes[index]?.title ?? 'Product moment').slice(0, 60),
      subtitle: trimLine(safeString(scene.subtitle, fallback.scenes[index]?.subtitle ?? ''), 120),
      visualPrompt: safeString(scene.visualPrompt, 'Product launch visual'),
      assetId: scene.assetId
    }))
  };
}

function safeString(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim() ? value.trim() : fallback;
}

function safeColor(value: unknown, fallback: string) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function trimLine(value: string, max = 110) {
  const compact = value.replace(/\s+/g, ' ').trim();
  if (compact.length <= max) return compact;
  const cut = compact.slice(0, max + 1);
  return cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 18)).trim();
}
