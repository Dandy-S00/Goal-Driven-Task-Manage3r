
import { GoogleGenAI, Type } from "@google/genai";
import { Task, WorkspaceSummary, WebResource } from "./types";
import { uid } from "./utils";

const API_KEY = process.env.API_KEY || "";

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

export const generateIntelligentPlan = async (
  goal: string,
  screenshotBase64?: string
): Promise<{ tasks: Task[]; summary: WorkspaceSummary }> => {
  if (!API_KEY) {
    throw new Error(
      "Missing Gemini API key. Set GEMINI_API_KEY in .env.local to generate AI plans."
    );
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const systemPrompt = `
    You are an advanced Goal-to-Action engine.
    1. Analyze the user's "Goal".
    2. If a workspace image is provided, identify open applications and browser tabs to understand current progress and tools.
    3. Use Google Search to find at least 3 high-quality web resources (tools, documentation, or guides) that would help achieve this specific goal.
    4. Generate a structured plan with 5-6 actionable tasks, each with micro-steps.
    
    Categorize tasks naturally (e.g., 'Setup', 'Execution', 'Review').
  `;

  const userPrompt = `Goal: "${goal}"${screenshotBase64 ? "\n\nI have attached a snapshot of my current workspace. Please analyze what's open." : ""}`;

  const contents = {
    parts: [
      { text: userPrompt },
      ...(screenshotBase64
        ? [{ inlineData: { data: screenshotBase64, mimeType: 'image/png' } }]
        : []),
    ],
  };

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents,
    config: {
      systemInstruction: systemPrompt,
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: {
            type: Type.OBJECT,
            properties: {
              detectedApps: { type: Type.ARRAY, items: { type: Type.STRING } },
              intent: { type: Type.STRING, description: "A brief professional interpretation of the current focus" },
              recommendedResources: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    uri: { type: Type.STRING }
                  },
                  required: ["title", "uri"]
                }
              }
            },
            required: ["detectedApps", "intent", "recommendedResources"]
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
                steps: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["id", "title", "description", "category", "steps"]
            }
          }
        },
        required: ["summary", "tasks"]
      }
    }
  });

  const result = JSON.parse(response.text || "{}") as RawResult;
  const summary = result.summary ?? {};

  const groundingResources: WebResource[] = [];
  const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
  if (chunks) {
    chunks.forEach((chunk) => {
      if (chunk.web?.uri) {
        groundingResources.push({
          title: chunk.web.title || "Reference",
          uri: chunk.web.uri,
        });
      }
    });
  }

  const finalResources = [...(summary.recommendedResources ?? []), ...groundingResources]
    .filter((v, i, a) => a.findIndex(t => t.uri === v.uri) === i)
    .slice(0, 6);

  return {
    tasks: (result.tasks ?? []).map<Task>((t) => ({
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
      resources: finalResources,
    },
  };
};
