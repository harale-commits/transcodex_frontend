import { Link } from 'react-router-dom';
import { ArrowRight, Cpu } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { WorkerStatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/EmptyState';
import { formatRelativeTime, truncateId } from '@/lib/formatters';
import type { WorkerInfo } from '@/types/api';

interface WorkerPoolSummaryProps {
  workers: WorkerInfo[];
  isLoading?: boolean;
}

export function WorkerPoolSummary({ workers, isLoading = false }: WorkerPoolSummaryProps) {
  const busyCount = workers.filter((w) => w.status === 'busy').length;
  const idleCount = workers.filter((w) => w.status === 'idle').length;

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-muted-foreground" />
          <CardTitle className="text-sm font-medium">Worker Pool</CardTitle>
        </div>
        <Link
          to="/workers"
          className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          View all
          <ArrowRight className="h-3 w-3" />
        </Link>
      </CardHeader>

      <CardContent className="flex-1 p-4">
        {isLoading && workers.length === 0 ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : workers.length === 0 ? (
          <EmptyState
            icon={Cpu}
            title="No active workers detected"
            description="Start a TranscodeX worker process to begin consuming stream tasks."
          />
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-sm border border-border bg-background/50 px-3 py-2 font-mono text-xs">
              <span className="text-muted-foreground">Pool utilization</span>
              <span className="text-foreground">
                <span className="text-primary">{busyCount} busy</span> ·{' '}
                <span className="text-success">{idleCount} idle</span>
              </span>
            </div>

            <div className="divide-y divide-border rounded-sm border border-border">
              {workers.slice(0, 5).map((worker) => (
                <div
                  key={worker.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-mono font-medium text-foreground">
                      {worker.id}
                    </div>
                    <div className="truncate font-mono text-[11px] text-muted-foreground">
                      {worker.current_job_id
                        ? `Job ${truncateId(worker.current_job_id, 8)} · ${worker.current_profile}`
                        : `Heartbeat ${formatRelativeTime(worker.last_heartbeat)}`}
                    </div>
                  </div>
                  <WorkerStatusBadge status={worker.status} />
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
