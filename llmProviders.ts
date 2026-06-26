import { LLMProviderDef } from './types';

export const LLM_PROVIDERS: LLMProviderDef[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    format: 'gemini',
    apiBase: 'https://generativelanguage.googleapis.com',
    models: [
      { id: 'gemini-2.5-flash-preview-05-20', name: 'Gemini 2.5 Flash (Preview)', vision: true },
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', vision: true },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', vision: true },
    ],
    defaultModel: 'gemini-2.5-flash-preview-05-20',
    supportsVision: true,
    headerStyle: 'bearer',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    format: 'openai',
    apiBase: 'https://api.openai.com/v1',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', vision: true },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', vision: true },
      { id: 'gpt-4.1', name: 'GPT-4.1', vision: true },
      { id: 'gpt-4.1-mini', name: 'GPT-4.1 Mini', vision: true },
      { id: 'o3-mini', name: 'o3-mini', vision: false },
    ],
    defaultModel: 'gpt-4o',
    supportsVision: true,
    headerStyle: 'bearer',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    format: 'anthropic',
    apiBase: 'https://api.anthropic.com',
    models: [
      { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', vision: true },
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', vision: true },
      { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', vision: true },
    ],
    defaultModel: 'claude-sonnet-4-20250514',
    supportsVision: true,
    headerStyle: 'x-api-key',
  },
  {
    id: 'mistral',
    name: 'Mistral AI',
    format: 'openai',
    apiBase: 'https://api.mistral.ai/v1',
    models: [
      { id: 'mistral-large-latest', name: 'Mistral Large', vision: false },
      { id: 'mistral-small-latest', name: 'Mistral Small', vision: false },
      { id: 'pixtral-large-latest', name: 'Pixtral Large', vision: true },
    ],
    defaultModel: 'mistral-large-latest',
    supportsVision: true,
    headerStyle: 'bearer',
  },
  {
    id: 'groq',
    name: 'Groq',
    format: 'openai',
    apiBase: 'https://api.groq.com/openai/v1',
    models: [
      { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B', vision: false },
      { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant', vision: false },
      { id: 'gemma2-9b-it', name: 'Gemma 2 9B', vision: false },
    ],
    defaultModel: 'llama-3.3-70b-versatile',
    supportsVision: false,
    headerStyle: 'bearer',
  },
  {
    id: 'custom',
    name: 'Custom (OpenAI-compatible)',
    format: 'openai',
    apiBase: '',
    models: [
      { id: 'custom', name: 'Custom Model', vision: false },
    ],
    defaultModel: 'custom',
    supportsVision: false,
    headerStyle: 'bearer',
  },
];

export const getProvider = (id: string): LLMProviderDef | undefined =>
  LLM_PROVIDERS.find((p) => p.id === id);

export const DEFAULT_SETTINGS = {
  providerId: 'gemini',
  modelId: 'gemini-2.5-flash-preview-05-20',
  apiKey: '',
  customBaseUrl: '',
};
