import { Plan, Step, Task, LLMSettings } from './types';
import { uid } from './utils';
import { DEFAULT_SETTINGS } from './llmProviders';

const STORAGE_KEY = 'aura.plans.v1';
const SETTINGS_KEY = 'aura.llm-settings.v1';

interface PersistedState {
  plans: Plan[];
  activePlanId: string | null;
}

const isStep = (value: unknown): value is Step => {
  if (typeof value !== 'object' || value === null) return false;
  const step = value as Record<string, unknown>;
  return typeof step.text === 'string';
};

const normalizeStep = (value: unknown): Step => {
  if (typeof value === 'string') {
    return { id: uid(), text: value, done: false };
  }
  if (isStep(value)) {
    const step = value as Partial<Step>;
    return { id: step.id ?? uid(), text: step.text ?? '', done: Boolean(step.done) };
  }
  return { id: uid(), text: '', done: false };
};

const normalizeTask = (value: unknown): Task => {
  const task = (typeof value === 'object' && value !== null ? value : {}) as Partial<Task> & {
    steps?: unknown[];
  };
  const steps = Array.isArray(task.steps) ? task.steps.map(normalizeStep) : [];
  const status: Task['status'] =
    task.status === 'completed' || task.status === 'in-progress' ? task.status : 'pending';
  return {
    id: task.id ?? uid(),
    title: task.title ?? 'Untitled task',
    description: task.description ?? '',
    category: task.category ?? 'General',
    status,
    steps,
  };
};

const normalizePlan = (value: unknown): Plan => {
  const plan = (typeof value === 'object' && value !== null ? value : {}) as Partial<Plan> & {
    tasks?: unknown[];
  };
  const now = Date.now();
  return {
    id: plan.id ?? uid(),
    goal: plan.goal ?? '',
    createdAt: typeof plan.createdAt === 'number' ? plan.createdAt : now,
    updatedAt: typeof plan.updatedAt === 'number' ? plan.updatedAt : now,
    summary: plan.summary ?? null,
    tasks: Array.isArray(plan.tasks) ? plan.tasks.map(normalizeTask) : [],
  };
};

export const loadState = (): PersistedState => {
  if (typeof localStorage === 'undefined') {
    return { plans: [], activePlanId: null };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { plans: [], activePlanId: null };
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const plans = Array.isArray(parsed.plans) ? parsed.plans.map(normalizePlan) : [];
    const activePlanId =
      typeof parsed.activePlanId === 'string' && plans.some((p) => p.id === parsed.activePlanId)
        ? parsed.activePlanId
        : plans[0]?.id ?? null;
    return { plans, activePlanId };
  } catch (error) {
    console.error('Failed to load saved plans:', error);
    return { plans: [], activePlanId: null };
  }
};

export const saveState = (state: PersistedState): void => {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save plans:', error);
  }
};

export const createEmptyPlan = (goal = ''): Plan => {
  const now = Date.now();
  return {
    id: uid(),
    goal,
    createdAt: now,
    updatedAt: now,
    summary: null,
    tasks: [],
  };
};

export const loadSettings = (): LLMSettings => {
  if (typeof localStorage === 'undefined') return { ...DEFAULT_SETTINGS };
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<LLMSettings>;
    return {
      providerId: parsed.providerId ?? DEFAULT_SETTINGS.providerId,
      modelId: parsed.modelId ?? DEFAULT_SETTINGS.modelId,
      apiKey: parsed.apiKey ?? DEFAULT_SETTINGS.apiKey,
      customBaseUrl: parsed.customBaseUrl ?? DEFAULT_SETTINGS.customBaseUrl,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
};

export const saveSettings = (settings: LLMSettings): void => {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Failed to save LLM settings:', error);
  }
};
