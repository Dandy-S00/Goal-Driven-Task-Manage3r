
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
