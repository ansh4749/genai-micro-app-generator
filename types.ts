// Domain Types for the Micro-App Generator

export interface LogEvent {
  id: string;
  timestamp: string;
  actor: 'User' | 'Client UI' | 'Backend API' | 'GenAI Orchestrator' | 'IntentAgent' | 'MicroAppArchitectAgent' | 'Data Fetcher' | 'Workflow Executor' | 'Automation Scheduler';
  message: string;
  status: 'info' | 'success' | 'warning' | 'error';
  metadata?: any;
}

export type ViewType = 'dashboard' | 'comparison' | 'list' | 'summary' | 'form';

export interface MicroAppView {
  id: string;
  title: string;
  type: ViewType;
  // Dynamic data payload populated by agents
  data?: any; 
  // Configuration for the UI renderer
  config?: {
    columns?: string[];
    chartType?: 'bar' | 'line' | 'pie';
    primaryKey?: string;
    actions?: string[];
  };
}

export interface WorkflowStep {
  id: string;
  action: 'render_view' | 'auto_fill_form' | 'submit_form' | 'upload_file' | 'external_api_call';
  description: string;
  target?: string;
  required_consent?: string[];
}

export interface AutomationSpec {
  id: string;
  name: string;
  trigger: 'price_drop' | 'new_item' | 'schedule';
  interval?: string;
}

export interface MicroAppSpec {
  microapp_id: string;
  title: string;
  description: string;
  status: 'generating' | 'ready' | 'degraded';
  views: MicroAppView[];
  workflow: {
    steps: WorkflowStep[];
    one_click: boolean;
  };
  automations?: AutomationSpec[];
  ui_preferences?: {
    theme?: 'light' | 'dark';
    default_view?: string;
  };
}

export interface AppState {
  phase: 'idle' | 'analyzing' | 'architecting' | 'populating' | 'ready' | 'error';
  logs: LogEvent[];
  currentSpec: MicroAppSpec | null;
  progress: number; // 0-100
}