import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Film, MoreHorizontal, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { JobStatusBadge } from '@/components/common/StatusBadge';
import { CopyButton } from '@/components/common/CopyButton';
import { EmptyState } from '@/components/common/EmptyState';
import { useDeleteJob } from '@/hooks/useJobs';
import {
  formatBytes,
  formatDateTime,
  formatDurationSeconds,
  formatRelativeTime,
  truncateId,
} from '@/lib/formatters';
import type { Job } from '@/types/api';

interface JobsTableProps {
  jobs: Job[];
  isLoading?: boolean;
  compact?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function JobsTable({
  jobs,
  isLoading = false,
  compact = false,
  emptyTitle = 'No transcoding jobs',
  emptyDescription = 'Upload a source video to start your first transcoding pipeline.',
  emptyAction,
}: JobsTableProps) {
  const navigate = useNavigate();
  const deleteMutation = useDeleteJob();
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);

  const handleConfirmDelete = async () => {
    if (!jobToDelete) return;
    try {
      await deleteMutation.mutateAsync(jobToDelete.id);
      toast.success('Job deleted', {
        description: `${jobToDelete.original_filename} and its artifacts were removed.`,
      });
      setJobToDelete(null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete job';
      toast.error('Delete failed', { description: msg });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: compact ? 4 : 6 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full rounded-sm" />
        ))}
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={Film}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[120px]">Job ID</TableHead>
              <TableHead>Source File</TableHead>
              {!compact ? <TableHead>Metadata</TableHead> : null}
              <TableHead>Profiles</TableHead>
              <TableHead className="w-[160px]">Progress</TableHead>
              <TableHead className="w-[130px]">Status</TableHead>
              <TableHead className="w-[120px]">Created</TableHead>
              <TableHead className="w-[60px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map((job) => (
              <TableRow
                key={job.id}
                onClick={() => navigate(`/jobs/${job.id}`)}
                className="cursor-pointer"
              >
                <TableCell className="font-mono text-xs text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Link
                      to={`/jobs/${job.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-foreground hover:text-primary"
                    >
                      {truncateId(job.id, 8)}
                    </Link>
                    <CopyButton value={job.id} label="Job ID copied" />
                  </div>
                </TableCell>

                <TableCell>
                  <div className="max-w-[240px]">
                    <div className="truncate font-medium text-foreground">
                      {job.original_filename}
                    </div>
                    <div className="font-mono text-[11px] text-muted-foreground">
                      {formatBytes(job.metadata?.size_bytes)} ·{' '}
                      {formatDurationSeconds(job.metadata?.duration_sec)}
                    </div>
                  </div>
                </TableCell>

                {!compact ? (
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {job.metadata?.width && job.metadata?.height
                      ? `${job.metadata.width}×${job.metadata.height}`
                      : '—'}{' '}
                    {job.metadata?.video_codec ? `· ${job.metadata.video_codec}` : ''}
                  </TableCell>
                ) : null}

                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {job.profiles.map((profile) => (
                      <Badge
                        key={profile}
                        variant="neutral"
                        className="px-1.5 py-0 font-mono text-[10px]"
                      >
                        {profile}
                      </Badge>
                    ))}
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={job.progress} className="h-1.5 w-24" />
                    <span className="w-9 text-right font-mono text-xs tabular-nums text-foreground">
                      {Math.round(job.progress)}%
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-muted-foreground">
                    {job.completed_tasks}/{job.total_tasks} tasks
                  </div>
                </TableCell>

                <TableCell>
                  <JobStatusBadge status={job.status} />
                </TableCell>

                <TableCell
                  title={formatDateTime(job.created_at)}
                  className="font-mono text-xs text-muted-foreground"
                >
                  {formatRelativeTime(job.created_at)}
                </TableCell>

                <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" aria-label="Job actions">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/jobs/${job.id}`)}>
                        <ArrowUpRight className="mr-2 h-3.5 w-3.5" />
                        Inspect pipeline
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        className="text-destructive focus:text-destructive"
                        onClick={() => setJobToDelete(job)}
                      >
                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                        Delete job
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={Boolean(jobToDelete)} onOpenChange={(open) => !open && setJobToDelete(null)}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Delete transcoding job?</DialogTitle>
            <DialogDescription>
              This permanently removes{' '}
              <span className="font-mono text-foreground">
                {jobToDelete?.original_filename}
              </span>{' '}
              ({truncateId(jobToDelete?.id, 8)}) and all transcoded output files from disk and Redis.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setJobToDelete(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleConfirmDelete}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete job'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
