import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { JobsTable } from '@/components/jobs/JobsTable';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { useJobs } from '@/hooks/useJobs';
import { usePreferences } from '@/context/PreferencesContext';

const STATUS_TABS = [
  { value: 'all', label: 'All' },
  { value: 'queued', label: 'Queued' },
  { value: 'processing', label: 'Processing' },
  { value: 'completed', label: 'Completed' },
  { value: 'partial_failed', label: 'Partial Failed' },
  { value: 'failed', label: 'Failed' },
];

const PAGE_SIZE = 20;

export function Jobs() {
  const { preferences, openNewJobDialog } = usePreferences();
  const [status, setStatus] = useState(preferences.defaultJobStatus || 'all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  const offset = page * PAGE_SIZE;

  const { data, isLoading, isError, error, refetch } = useJobs({
    status: status === 'all' ? '' : status,
    limit: PAGE_SIZE,
    offset,
  });

  const filteredJobs = useMemo(() => {
    const raw = data?.jobs || [];
    const q = search.trim().toLowerCase();
    if (!q) return raw;
    return raw.filter(
      (job) =>
        job.original_filename.toLowerCase().includes(q) ||
        job.id.toLowerCase().includes(q) ||
        job.profiles.some((p) => p.toLowerCase().includes(q))
    );
  }, [data?.jobs, search]);

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleStatusChange = (nextStatus: string) => {
    setStatus(nextStatus);
    setPage(0);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-foreground">
            Transcoding Jobs
          </h1>
          <p className="text-xs text-muted-foreground">
            Inspect pipeline progress, source stream metadata, and encoded outputs across all jobs.
          </p>
        </div>

        <Button size="sm" onClick={openNewJobDialog} className="self-start sm:self-auto">
          <Plus className="h-3.5 w-3.5" />
          New transcoding job
        </Button>
      </div>

      {isError ? <BackendErrorBanner error={error} onRetry={() => void refetch()} /> : null}

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Tabs value={status} onValueChange={handleStatusChange}>
          <TabsList className="h-auto flex-wrap justify-start">
            {STATUS_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        <div className="relative w-full md:w-72">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename, ID, profile..."
            className="h-8 pl-8 text-xs"
          />
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <JobsTable
            jobs={filteredJobs}
            isLoading={isLoading}
            emptyTitle={
              search
                ? 'No matching jobs on this page'
                : status === 'all'
                  ? 'No transcoding jobs yet'
                  : `No ${status.replace('_', ' ')} jobs`
            }
            emptyDescription={
              search
                ? 'Clear your search query to see all jobs in this view.'
                : 'Upload a video file to dispatch transcoding tasks to the worker pool.'
            }
            emptyAction={
              !search ? (
                <Button size="sm" onClick={openNewJobDialog}>
                  <Plus className="h-3.5 w-3.5" />
                  New transcoding job
                </Button>
              ) : undefined
            }
          />
        </CardContent>
      </Card>

      {total > PAGE_SIZE ? (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-mono">
            Showing {offset + 1}–{Math.min(offset + PAGE_SIZE, total)} of {total} jobs
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </Button>
            <span className="font-mono">
              Page {page + 1} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
