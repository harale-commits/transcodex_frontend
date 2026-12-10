import { WorkerStatsCards } from '@/components/workers/WorkerStatsCards';
import { WorkerGrid } from '@/components/workers/WorkerGrid';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { useWorkers } from '@/hooks/useWorkers';

export function Workers() {
  const { data: workers = [], isLoading, isError, error, refetch } = useWorkers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Worker Pool</h1>
        <p className="text-xs text-muted-foreground">
          Live Redis heartbeat registry and active FFmpeg task assignments for every worker node.
        </p>
      </div>

      {isError ? <BackendErrorBanner error={error} onRetry={() => void refetch()} /> : null}

      <WorkerStatsCards workers={workers} />

      <div className="space-y-3">
        <h2 className="text-sm font-medium text-foreground">
          Worker Nodes ({workers.length})
        </h2>
        <WorkerGrid workers={workers} isLoading={isLoading} />
      </div>
    </div>
  );
}
