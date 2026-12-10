export type JobStatus =
  | 'queued'
  | 'processing'
  | 'completed'
  | 'partial_failed'
  | 'failed';

export type TaskStatus = 'queued' | 'processing' | 'completed' | 'failed';

export type WorkerStatus = 'idle' | 'busy' | 'offline';

export interface ProfileSpec {
  name: string;
  label: string;
  height: number;
  video_bitrate: string;
  max_rate: string;
  buf_size: string;
  audio_bitrate: string;
  preset: string;
  format: string;
}

export interface ProfilesResponse {
  profiles: ProfileSpec[];
  default_profiles: string[];
  max_upload_bytes: number;
  allowed_extensions: string[];
}

export interface VideoMetadata {
  duration_sec: number;
  width: number;
  height: number;
  video_codec: string;
  audio_codec?: string;
  has_audio: boolean;
  bitrate: number;
  fps: number;
  format_name: string;
  size_bytes: number;
}

export interface Task {
  id: string;
  job_id: string;
  profile: string;
  format: string;
  status: TaskStatus;
  progress: number;
  output_path: string;
  output_size_bytes: number;
  worker_id?: string;
  attempt: number;
  max_retries: number;
  error?: string;
  started_at?: string;
  completed_at?: string;
  duration_ms: number;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  original_filename: string;
  input_path: string;
  status: JobStatus;
  progress: number;
  profiles: string[];
  metadata: VideoMetadata;
  tasks: Task[];
  total_tasks: number;
  completed_tasks: number;
  failed_tasks: number;
  error?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

export interface JobListResponse {
  jobs: Job[];
  total: number;
  limit: number;
  offset: number;
}

export interface WorkerInfo {
  id: string;
  status: WorkerStatus;
  online: boolean;
  current_job_id: string;
  current_task_id: string;
  current_profile: string;
  last_heartbeat: string;
}

export interface DashboardStats {
  total_jobs: number;
  queued_jobs: number;
  processing_jobs: number;
  completed_jobs: number;
  partial_failed_jobs: number;
  failed_jobs: number;
  total_tasks: number;
  completed_tasks: number;
  failed_tasks: number;
  active_workers: number;
  queue_depth: number;
  pending_tasks: number;
  total_input_bytes: number;
  total_output_bytes: number;
  avg_transcode_time_ms: number;
}

export interface HealthStatus {
  status: string;
  healthy: boolean;
  error: string | null;
}

export type SSEEventType =
  | 'job.created'
  | 'job.processing'
  | 'job.completed'
  | 'job.partial_failed'
  | 'job.failed'
  | 'task.queued'
  | 'task.started'
  | 'task.progress'
  | 'task.completed'
  | 'task.failed'
  | 'task.retrying'
  | 'worker.online'
  | 'worker.idle'
  | 'worker.busy'
  | 'worker.offline';

export interface TranscodeEvent {
  id: string;
  type: SSEEventType | string;
  job_id?: string;
  task_id?: string;
  worker_id?: string;
  profile?: string;
  status: string;
  progress: number;
  message?: string;
  error?: string;
  timestamp: string;
}

export type SSEConnectionState = 'connecting' | 'connected' | 'reconnecting' | 'disconnected';

export interface UIPreferences {
  compactEvents: boolean;
  autoScrollEvents: boolean;
  defaultJobStatus: string;
}
