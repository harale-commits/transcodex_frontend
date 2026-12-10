import { useState } from 'react';
import { Download, Eye, Film, RotateCw } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { TaskStatusBadge } from '@/components/common/StatusBadge';
import { CopyButton } from '@/components/common/CopyButton';
import { getDownloadUrl } from '@/api/jobs';
import {
  formatBytes,
  formatDurationMs,
  sanitizeTaskError,
  truncateId,
} from '@/lib/formatters';
import type { Task } from '@/types/api';

interface TaskListProps {
  jobId: string;
  tasks: Task[];
}

export function TaskList({ jobId, tasks }: TaskListProps) {
  const [previewTask, setPreviewTask] = useState<Task | null>(null);

  if (tasks.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-xs text-muted-foreground">
          No profile tasks found for this job.
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {tasks.map((task) => {
          const sanitizedError = sanitizeTaskError(task.error);
          const downloadHref = getDownloadUrl(jobId, task.profile);

          return (
            <Card key={task.id} className="overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-4 py-3">
                <div className="flex items-center gap-2">
                  <Badge variant="neutral" className="font-mono text-xs font-semibold">
                    {task.profile}
                  </Badge>
                  <span className="font-mono text-[11px] uppercase text-muted-foreground">
                    {task.format || 'mp4'}
                  </span>
                  {task.attempt > 1 ? (
                    <Badge variant="warning" className="gap-1 font-mono text-[10px]">
                      <RotateCw className="h-2.5 w-2.5" />
                      Attempt {task.attempt}/{task.max_retries}
                    </Badge>
                  ) : null}
                </div>
                <TaskStatusBadge status={task.status} />
              </CardHeader>

              <CardContent className="space-y-3 p-4">
                {/* Progress */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Encoding progress</span>
                    <span className="font-mono font-medium tabular-nums text-foreground">
                      {Math.round(task.progress)}%
                    </span>
                  </div>
                  <Progress value={task.progress} className="h-1.5" />
                </div>

                {/* Metadata grid */}
                <div className="grid grid-cols-3 gap-2 rounded-sm border border-border bg-background/50 px-3 py-2 font-mono text-[11px]">
                  <div>
                    <div className="text-[10px] text-muted-foreground">Worker</div>
                    <div className="truncate text-foreground">
                      {task.worker_id ? truncateId(task.worker_id, 12) : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground">Duration</div>
                    <div className="text-foreground">{formatDurationMs(task.duration_ms)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted-foreground">Output Size</div>
                    <div className="text-foreground">
                      {task.output_size_bytes > 0 ? formatBytes(task.output_size_bytes) : '—'}
                    </div>
                  </div>
                </div>

                {/* Task ID + Retry metadata */}
                <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <span>Task {truncateId(task.id, 8)}</span>
                    <CopyButton value={task.id} label="Task ID copied" />
                  </div>
                  <span>
                    Attempt {task.attempt}/{task.max_retries}
                  </span>
                </div>

                {/* Sanitized error */}
                {sanitizedError ? (
                  <div className="rounded-sm border border-destructive/30 bg-destructive/10 px-2.5 py-2 font-mono text-[11px] text-destructive">
                    {sanitizedError}
                  </div>
                ) : null}

                {/* Download / Preview */}
                {task.status === 'completed' ? (
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setPreviewTask(task)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview
                    </Button>
                    <Button asChild size="sm" className="flex-1">
                      <a href={downloadHref} download>
                        <Download className="h-3.5 w-3.5" />
                        Download {task.profile}
                      </a>
                    </Button>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Video preview modal */}
      <Dialog open={Boolean(previewTask)} onOpenChange={(open) => !open && setPreviewTask(null)}>
        <DialogContent className="sm:max-w-[760px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Film className="h-4 w-4 text-primary" />
              Output Preview — {previewTask?.profile}
            </DialogTitle>
            <DialogDescription className="font-mono text-xs">
              {previewTask ? `${formatBytes(previewTask.output_size_bytes)} · ${previewTask.format}` : ''}
            </DialogDescription>
          </DialogHeader>
          {previewTask ? (
            <div className="overflow-hidden rounded-md border border-border bg-black">
              <video
                key={previewTask.id}
                src={getDownloadUrl(jobId, previewTask.profile, { inline: true })}
                controls
                autoPlay
                className="max-h-[440px] w-full"
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
