import { GoogleGenAI, Type } from '@google/genai';
import { Task, WorkspaceSummary, WebResource, LLMSettings, LLMProviderDef } from './types';
import { getProvider } from './llmProviders';
import { uid } from './utils';

const SYSTEM_PROMPT = `You are an advanced Goal-to-Action engine.
1. Analyze the user's "Goal".
2. If a workspace image is provided, identify open applications and browser tabs to understand current progress and tools.
3. Generate a structured plan with 5-6 actionable tasks, each with micro-steps.

Categorize tasks naturally (e.g., 'Setup', 'Execution', 'Review').

Respond with valid JSON matching this schema:
{
  "summary": {
    "detectedApps": ["string"],
    "intent": "brief professional interpretation of the focus",
    "recommendedResources": [{ "title": "string", "uri": "string" }]
  },
  "tasks": [
    {
      "id": "string",
      "title": "string",
      "description": "string",
      "category": "string",
      "steps": ["string"]
    }
  ]
}

Always return 3-6 recommended resources as URLs to tools, docs, or guides relevant to the goal.`;

interface RawTask {
  id?: string;
  title?: string;
  description?: string;
  category?: string;
  steps?: string[];
}

interface RawSummary {
  detectedApps?: string[];
  intent?: string;
  recommendedResources?: WebResource[];
}

interface RawResult {
  summary?: RawSummary;
  tasks?: RawTask[];
}

const parseResult = (text: string): RawResult => {
  let cleaned = text.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) cleaned = fenceMatch[1].trim();
  return JSON.parse(cleaned) as RawResult;
};

const toTasks = (raw: RawResult): { tasks: Task[]; summary: WorkspaceSummary } => {
  const summary = raw.summary ?? {};
  const resources = (summary.recommendedResources ?? [])
    .filter((r) => r.title && r.uri)
    .slice(0, 6);
  return {
    tasks: (raw.tasks ?? []).map<Task>((t) => ({
      id: t.id || uid(),
      title: t.title ?? 'Untitled task',
      description: t.description ?? '',
      category: t.category ?? 'General',
      status: 'pending',
      steps: (t.steps ?? []).map((text) => ({ id: uid(), text, done: false })),
    })),
    summary: {
      detectedApps: summary.detectedApps ?? [],
      intent: summary.intent ?? '',
      resources,
    },
  };
};

const callGemini = async (
  apiKey: string,
  modelId: string,
  goal: string,
  screenshotBase64?: string
): Promise<{ tasks: Task[]; summary: WorkspaceSummary }> => {
  const ai = new GoogleGenAI({ apiKey });
  const userPrompt = `Goal: "${goal}"${screenshotBase64 ? '\n\nI have attached a snapshot of my current workspace. Please analyze what\'s open.' : ''}`;
  const contents = {
    parts: [
      { text: userPrompt },
      ...(screenshotBase64
        ? [{ inlineData: { data: screenshotBase64, mimeType: 'image/png' } }]
        : []),
    ],
  };

  const response = await ai.models.generateContent({
    model: modelId,
    contents,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      tools: [{ googleSearch: {} }],
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.OBJECT,
            properties: {
              detectedApps: { type: Type.ARRAY, items: { type: Type.STRING } },
              intent: { type: Type.STRING },
              recommendedResources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    uri: { type: Type.STRING },
                  },
                  required: ['title', 'uri'],
                },
              },
            },
            required: ['detectedApps', 'intent', 'recommendedResources'],
          },
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                category: { type: Type.STRING },
                steps: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['id', 'title', 'description', 'category', 'steps'],
            },
          },
        },
        required: ['summary', 'tasks'],
      },
    },
  });

  const raw = JSON.parse(response.text || '{}') as RawResult;

  const groundingResources: WebResource[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (chunks) {
    chunks.forEach((chunk) => {
      if (chunk.web?.uri) {
        groundingResources.push({ title: chunk.web.title || 'Reference', uri: chunk.web.uri });
      }
    });
  }

  const result = toTasks(raw);
  const allResources = [...result.summary.resources, ...groundingResources]
    .filter((v, i, a) => a.findIndex((t) => t.uri === v.uri) === i)
    .slice(0, 6);
  result.summary.resources = allResources;
  return result;
};

const buildOpenAIMessages = (
  goal: string,
  screenshotBase64?: string,
  supportsVision?: boolean
) => {
  const userContent: Array<Record<string, unknown>> = [
    { type: 'text', text: `Goal: "${goal}"${screenshotBase64 && supportsVision ? '\n\nI have attached a snapshot of my current workspace. Please analyze what\'s open.' : ''}` },
  ];
  if (screenshotBase64 && supportsVision) {
    userContent.push({
      type: 'image_url',
      image_url: { url: `data:image/png;base64,${screenshotBase64}` },
    });
  }
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: userContent },
  ];
};

const callOpenAIFormat = async (
  apiKey: string,
  apiBase: string,
  modelId: string,
  goal: string,
  supportsVision: boolean,
  screenshotBase64?: string
): Promise<{ tasks: Task[]; summary: WorkspaceSummary }> => {
  const messages = buildOpenAIMessages(goal, screenshotBase64, supportsVision);
  const body: Record<string, unknown> = {
    model: modelId,
    messages,
    response_format: { type: 'json_object' },
    temperature: 0.7,
  };

  const res = await fetch(`${apiBase}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${errBody}`);
  }

  const json = (await res.json()) as { choices: { message: { content: string } }[] };
  const text = json.choices?.[0]?.message?.content ?? '{}';
  return toTasks(parseResult(text));
};

const callAnthropic = async (
  apiKey: string,
  modelId: string,
  goal: string,
  supportsVision: boolean,
  screenshotBase64?: string
): Promise<{ tasks: Task[]; summary: WorkspaceSummary }> => {
  const userContent: Array<Record<string, unknown>> = [];
  if (screenshotBase64 && supportsVision) {
    userContent.push({
      type: 'image',
      source: { type: 'base64', media_type: 'image/png', data: screenshotBase64 },
    });
  }
  userContent.push({
    type: 'text',
    text: `Goal: "${goal}"${screenshotBase64 && supportsVision ? '\n\nI have attached a snapshot of my current workspace. Please analyze what\'s open.' : ''}`,
  });

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: modelId,
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: 'user', content: userContent }],
    }),
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${errBody}`);
  }

  const json = (await res.json()) as { content: { type: string; text: string }[] };
  const textBlock = json.content?.find((b) => b.type === 'text');
  return toTasks(parseResult(textBlock?.text ?? '{}'));
};

export const generatePlan = async (
  settings: LLMSettings,
  goal: string,
  screenshotBase64?: string
): Promise<{ tasks: Task[]; summary: WorkspaceSummary }> => {
  const provider = getProvider(settings.providerId);
  if (!provider) throw new Error(`Unknown provider: ${settings.providerId}`);

  const apiKey = settings.apiKey;
  if (!apiKey) {
    throw new Error(
      `No API key configured for ${provider.name}. Open Settings to add one.`
    );
  }

  const modelId = settings.modelId || provider.defaultModel;
  const modelDef = provider.models.find((m) => m.id === modelId);
  const supportsVision = modelDef?.vision ?? provider.supportsVision;

  switch (provider.format) {
    case 'gemini':
      return callGemini(apiKey, modelId, goal, screenshotBase64);

    case 'anthropic':
      return callAnthropic(apiKey, modelId, goal, supportsVision, screenshotBase64);

    case 'openai': {
      const base = provider.id === 'custom' && settings.customBaseUrl
        ? settings.customBaseUrl.replace(/\/+$/, '')
        : provider.apiBase;
      if (!base) throw new Error('Custom provider requires a Base URL. Open Settings to add one.');
      return callOpenAIFormat(apiKey, base, modelId, goal, supportsVision, screenshotBase64);
    }

    default:
      throw new Error(`Unsupported provider format: ${provider.format}`);
  }
};
