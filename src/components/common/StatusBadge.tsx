import { Badge } from '@/components/ui/badge';
import { JOB_STATUS_LABELS, TASK_STATUS_LABELS } from '@/lib/constants';
import type { JobStatus, SSEConnectionState, TaskStatus, WorkerStatus } from '@/types/api';

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const label = JOB_STATUS_LABELS[status] || status.toUpperCase();
  const variant =
    status === 'completed'
      ? 'success'
      : status === 'processing'
        ? 'primary'
        : status === 'partial_failed'
          ? 'warning'
          : status === 'failed'
            ? 'destructive'
            : 'neutral';

  const dotClass =
    status === 'completed'
      ? 'bg-success'
      : status === 'processing'
        ? 'bg-primary animate-pulse'
        : status === 'partial_failed'
          ? 'bg-warning'
          : status === 'failed'
            ? 'bg-destructive'
            : 'bg-muted-foreground';

  return (
    <Badge variant={variant} className="font-mono text-[10px] font-medium">
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label}
    </Badge>
  );
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const label = TASK_STATUS_LABELS[status] || status.toUpperCase();
  const variant =
    status === 'completed'
      ? 'success'
      : status === 'processing'
        ? 'primary'
        : status === 'failed'
          ? 'destructive'
          : 'neutral';

  return (
    <Badge variant={variant} className="font-mono text-[10px] font-medium">
      {label}
    </Badge>
  );
}

export function WorkerStatusBadge({ status }: { status: WorkerStatus }) {
  const label = status.toUpperCase();
  const variant =
    status === 'busy'
      ? 'primary'
      : status === 'idle'
        ? 'success'
        : 'destructive';

  const dotClass =
    status === 'busy'
      ? 'bg-primary animate-pulse'
      : status === 'idle'
        ? 'bg-success'
        : 'bg-destructive';

  return (
    <Badge variant={variant} className="font-mono text-[10px] font-medium">
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label}
    </Badge>
  );
}

export function SSEStatusBadge({ state }: { state: SSEConnectionState }) {
  const config: Record<SSEConnectionState, { label: string; variant: 'success' | 'warning' | 'destructive' | 'neutral'; dot: string }> = {
    connected: { label: 'SSE LIVE', variant: 'success', dot: 'bg-success' },
    connecting: { label: 'SSE CONNECTING', variant: 'neutral', dot: 'bg-muted-foreground animate-pulse' },
    reconnecting: { label: 'SSE RECONNECTING', variant: 'warning', dot: 'bg-warning animate-pulse' },
    disconnected: { label: 'SSE OFFLINE', variant: 'destructive', dot: 'bg-destructive' },
  };
  const c = config[state];
  return (
    <Badge variant={c.variant} className="font-mono text-[10px]">
      <span className={`h-1.5 w-1.5 rounded-full ${c.dot}`} />
      {c.label}
    </Badge>
  );
}
