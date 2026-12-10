import { Link } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatsCards } from '@/components/dashboard/StatsCards';
import { ActivityChart } from '@/components/dashboard/ActivityChart';
import { WorkerPoolSummary } from '@/components/dashboard/WorkerPoolSummary';
import { RecentEventsList } from '@/components/dashboard/RecentEventsList';
import { JobsTable } from '@/components/jobs/JobsTable';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { useStats } from '@/hooks/useStats';
import { useJobs } from '@/hooks/useJobs';
import { useWorkers } from '@/hooks/useWorkers';
import { usePreferences } from '@/context/PreferencesContext';

export function Overview() {
  const { openNewJobDialog } = usePreferences();
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
    error: statsErrObj,
    refetch: refetchStats,
  } = useStats();
  const {
    data: jobsData,
    isLoading: jobsLoading,
    refetch: refetchJobs,
  } = useJobs({ limit: 8, offset: 0 });
  const {
    data: workers = [],
    isLoading: workersLoading,
    refetch: refetchWorkers,
  } = useWorkers();

  const jobs = jobsData?.jobs || [];

  const handleRetryAll = () => {
    void refetchStats();
    void refetchJobs();
    void refetchWorkers();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">Overview</h1>
          <p className="text-xs text-muted-foreground">
            Real-time distributed video transcoding telemetry, Redis stream queue depth, and worker pool status.
          </p>
        </div>
      </div>

      {statsError ? (
        <BackendErrorBanner error={statsErrObj} onRetry={handleRetryAll} />
      ) : null}

      <StatsCards stats={stats} isLoading={statsLoading} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ActivityChart jobs={jobs} stats={stats} />
        </div>
        <WorkerPoolSummary workers={workers} isLoading={workersLoading} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-4 py-3">
            <CardTitle className="text-sm font-medium">Recent Transcoding Jobs</CardTitle>
            <Link
              to="/jobs"
              className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              All jobs ({jobsData?.total ?? jobs.length})
              <ArrowRight className="h-3 w-3" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            <JobsTable
              jobs={jobs}
              isLoading={jobsLoading}
              compact
              emptyAction={
                <Button size="sm" onClick={openNewJobDialog}>
                  <Plus className="h-3.5 w-3.5" />
                  Create first job
                </Button>
              }
            />
          </CardContent>
        </Card>

        <RecentEventsList />
      </div>
    </div>
  );
}
