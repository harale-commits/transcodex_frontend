import { Link } from 'react-router-dom';
import { Cpu, HeartPulse, Terminal } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkerStatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { CopyButton } from '@/components/common/CopyButton';
import { formatDateTime, formatRelativeTime, truncateId } from '@/lib/formatters';
import type { WorkerInfo } from '@/types/api';

interface WorkerGridProps {
  workers: WorkerInfo[];
  isLoading?: boolean;
}

export function WorkerGrid({ workers, isLoading = false }: WorkerGridProps) {
  if (isLoading && workers.length === 0) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-44 w-full rounded-md" />
        ))}
      </div>
    );
  }

  if (workers.length === 0) {
    return (
      <EmptyState
        icon={Cpu}
        title="No workers connected"
        description="Start one or more TranscodeX worker binaries (`make run-worker` or `docker compose up --scale worker=2`) to process queued video tasks."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {workers.map((worker) => (
        <Card key={worker.id} className="flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <Cpu className="h-4 w-4 shrink-0 text-muted-foreground" />
              <CardTitle className="truncate font-mono text-xs font-semibold">
                {worker.id}
              </CardTitle>
              <CopyButton value={worker.id} label="Worker ID copied" />
            </div>
            <WorkerStatusBadge status={worker.status} />
          </CardHeader>

          <CardContent className="flex-1 space-y-3 p-4 text-xs">
            <div className="rounded-sm border border-border bg-background/50 p-3 font-mono">
              <div className="mb-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                Current Assignment
              </div>
              {worker.current_job_id ? (
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Job:</span>
                    <Link
                      to={`/jobs/${worker.current_job_id}`}
                      className="text-primary hover:underline"
                    >
                      {truncateId(worker.current_job_id, 12)}
                    </Link>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Task:</span>
                    <span className="text-foreground">
                      {truncateId(worker.current_task_id, 12)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Profile:</span>
                    <Badge variant="neutral" className="text-[10px]">
                      {worker.current_profile || '—'}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Idle — waiting on XREADGROUP</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <HeartPulse className="h-3.5 w-3.5 text-success" />
                Last heartbeat
              </span>
              <span title={formatDateTime(worker.last_heartbeat)} className="text-foreground">
                {formatRelativeTime(worker.last_heartbeat)}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
