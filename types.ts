
export interface Step {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed';
  category: string;
  steps: Step[];
}

export interface WebResource {
  title: string;
  uri: string;
}

export interface WorkspaceSummary {
  detectedApps: string[];
  intent: string;
  resources: WebResource[];
}

export interface Plan {
  id: string;
  goal: string;
  createdAt: number;
  updatedAt: number;
  summary: WorkspaceSummary | null;
  tasks: Task[];
}

export enum AnalysisStep {
  IDLE = 'IDLE',
  CAPTURING = 'CAPTURING',
  ANALYZING = 'ANALYZING',
  READY = 'READY'
}

export type LLMProviderFormat = 'openai' | 'anthropic' | 'gemini';

export interface LLMProviderDef {
  id: string;
  name: string;
  format: LLMProviderFormat;
  apiBase: string;
  models: { id: string; name: string; vision: boolean }[];
  defaultModel: string;
  supportsVision: boolean;
  headerStyle: 'bearer' | 'x-api-key';
}

export interface LLMSettings {
  providerId: string;
  modelId: string;
  apiKey: string;
  customBaseUrl: string;
}
