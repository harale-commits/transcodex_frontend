import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, FileVideo, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { JobStatusBadge } from '@/components/common/StatusBadge';
import { CopyButton } from '@/components/common/CopyButton';
import { BackendErrorBanner } from '@/components/common/BackendErrorBanner';
import { PipelineStatus } from '@/components/jobs/PipelineStatus';
import { TaskList } from '@/components/jobs/TaskList';
import { JobEventTimeline } from '@/components/jobs/JobEventTimeline';
import { useDeleteJob, useJob, useJobTasks } from '@/hooks/useJobs';
import {
  formatBitrate,
  formatBytes,
  formatDateTime,
  formatDurationSeconds,
  formatFps,
  truncateId,
} from '@/lib/formatters';

export function JobDetails() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const { data: job, isLoading, isError, error, refetch } = useJob(id);
  const { data: tasksResp } = useJobTasks(id);
  const deleteMutation = useDeleteJob();

  const tasks = tasksResp?.tasks && tasksResp.tasks.length > 0 ? tasksResp.tasks : job?.tasks || [];

  const handleDelete = async () => {
    if (!job) return;
    try {
      await deleteMutation.mutateAsync(job.id);
      toast.success('Job deleted', {
        description: `${job.original_filename} has been removed.`,
      });
      navigate('/jobs');
    } catch (err) {
      toast.error('Delete failed', {
        description: err instanceof Error ? err.message : 'Unable to delete job',
      });
    }
  };

  if (isLoading && !job) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !job) {
    return (
      <div className="space-y-4">
        <Link
          to="/jobs"
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Transcoding Jobs
        </Link>
        <BackendErrorBanner
          title="Unable to load job"
          error={error}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Transcoding Jobs
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="truncate text-xl font-semibold tracking-tight text-foreground">
              {job.original_filename}
            </h1>
            <JobStatusBadge status={job.status} />
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
            <span>ID: {job.id}</span>
            <CopyButton value={job.id} label="Job ID copied" />
            <span>·</span>
            <span>Created {formatDateTime(job.created_at)}</span>
          </div>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => setConfirmDelete(true)}
          className="self-start border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Delete job
        </Button>
      </div>

      {/* Overall progress + Pipeline */}
      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Overall Pipeline Progress ({job.completed_tasks}/{job.total_tasks} profiles finished)
            </span>
            <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
              {Math.round(job.progress)}%
            </span>
          </div>
          <Progress value={job.progress} className="h-2" />
          <PipelineStatus job={job} />
          {job.error ? (
            <div className="rounded-sm border border-destructive/30 bg-destructive/10 px-3 py-2 font-mono text-xs text-destructive">
              {job.error}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Source Video Metadata */}
      <Card>
        <CardHeader className="border-b border-border px-4 py-3">
          <CardTitle className="flex items-center gap-2 text-sm font-medium">
            <FileVideo className="h-4 w-4 text-muted-foreground" />
            Source Stream Metadata (FFprobe)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 p-4 font-mono text-xs sm:grid-cols-4 lg:grid-cols-6">
          <div>
            <div className="text-[10px] uppercase text-muted-foreground">Dimensions</div>
            <div className="mt-1 text-foreground">
              {job.metadata?.width && job.metadata?.height
                ? `${job.metadata.width} × ${job.metadata.height}`
                : '—'}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted-foreground">Duration</div>
            <div className="mt-1 text-foreground">
              {formatDurationSeconds(job.metadata?.duration_sec)}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted-foreground">File Size</div>
            <div className="mt-1 text-foreground">{formatBytes(job.metadata?.size_bytes)}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted-foreground">Video Codec</div>
            <div className="mt-1 text-foreground">{job.metadata?.video_codec || '—'}</div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted-foreground">Audio Codec</div>
            <div className="mt-1 text-foreground">
              {job.metadata?.has_audio ? job.metadata?.audio_codec || 'audio' : 'None'}
            </div>
          </div>
          <div>
            <div className="text-[10px] uppercase text-muted-foreground">Bitrate / FPS</div>
            <div className="mt-1 text-foreground">
              {formatBitrate(job.metadata?.bitrate)} · {formatFps(job.metadata?.fps)}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Per-profile Tasks */}
      <div className="space-y-3">
        <h2 className="text-sm font-medium text-foreground">
          Encoding Tasks ({tasks.length})
        </h2>
        <TaskList jobId={job.id} tasks={tasks} />
      </div>

      {/* Live Job Events */}
      <JobEventTimeline jobId={job.id} />

      {/* Delete Confirmation */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Delete transcoding job?</DialogTitle>
            <DialogDescription>
              This permanently deletes job{' '}
              <span className="font-mono text-foreground">{truncateId(job.id, 12)}</span> and
              all associated input/output files.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete job'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
