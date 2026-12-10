import type { JobStatus, SSEEventType, TaskStatus, UIPreferences } from '@/types/api';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1'
).replace(/\/+$/, '');

export const SSE_URL = `${API_BASE_URL}/events`;

export const APP_VERSION = '1.0.0';

export const DEFAULT_MAX_UPLOAD_BYTES = 512 * 1024 * 1024;
export const DEFAULT_ALLOWED_EXTENSIONS = ['.mp4', '.mov', '.mkv', '.webm', '.avi', '.m4v'];

export const SSE_EVENT_TYPES: SSEEventType[] = [
  'job.created',
  'job.processing',
  'job.completed',
  'job.partial_failed',
  'job.failed',
  'task.queued',
  'task.started',
  'task.progress',
  'task.completed',
  'task.failed',
  'task.retrying',
  'worker.online',
  'worker.idle',
  'worker.busy',
  'worker.offline',
];

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  queued: 'QUEUED',
  processing: 'PROCESSING',
  completed: 'COMPLETED',
  partial_failed: 'PARTIALLY_COMPLETED',
  failed: 'FAILED',
};

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  queued: 'QUEUED',
  processing: 'PROCESSING',
  completed: 'COMPLETED',
  failed: 'FAILED',
};

export const PREFS_STORAGE_KEY = 'transcodex:ui-preferences:v1';

export const DEFAULT_PREFERENCES: UIPreferences = {
  compactEvents: false,
  autoScrollEvents: true,
  defaultJobStatus: 'all',
};

export const MAX_EVENT_BUFFER = 1000;
