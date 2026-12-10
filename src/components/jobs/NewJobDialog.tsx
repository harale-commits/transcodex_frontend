import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  FileVideo,
  Film,
  Loader2,
  UploadCloud,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { usePreferences } from '@/context/PreferencesContext';
import { useCreateJob, useProfiles } from '@/hooks/useJobs';
import { DEFAULT_ALLOWED_EXTENSIONS, DEFAULT_MAX_UPLOAD_BYTES } from '@/lib/constants';
import { formatBytes } from '@/lib/formatters';
import { cn } from '@/lib/utils';

const FALLBACK_PROFILES = [
  { name: '1080p', label: '1080p Full HD', height: 1080, video_bitrate: '5000k', max_rate: '5350k', buf_size: '7500k', audio_bitrate: '192k', preset: 'medium', format: 'mp4' },
  { name: '720p', label: '720p HD', height: 720, video_bitrate: '2800k', max_rate: '2996k', buf_size: '4200k', audio_bitrate: '128k', preset: 'medium', format: 'mp4' },
  { name: '480p', label: '480p SD', height: 480, video_bitrate: '1400k', max_rate: '1498k', buf_size: '2100k', audio_bitrate: '128k', preset: 'medium', format: 'mp4' },
  { name: '360p', label: '360p Low', height: 360, video_bitrate: '800k', max_rate: '856k', buf_size: '1200k', audio_bitrate: '96k', preset: 'medium', format: 'mp4' },
];

export function NewJobDialog() {
  const navigate = useNavigate();
  const { newJobOpen, setNewJobOpen } = usePreferences();
  const { data: profilesData } = useProfiles();
  const createJobMutation = useCreateJob();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [selectedProfiles, setSelectedProfiles] = useState<string[]>(['720p', '480p', '360p']);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<{
    loaded: number;
    total: number;
    percent: number;
  } | null>(null);

  const availableProfiles =
    profilesData?.profiles && profilesData.profiles.length > 0
      ? profilesData.profiles
      : FALLBACK_PROFILES;

  const allowedExtensions = profilesData?.allowed_extensions || DEFAULT_ALLOWED_EXTENSIONS;
  const maxUploadBytes = profilesData?.max_upload_bytes || DEFAULT_MAX_UPLOAD_BYTES;

  useEffect(() => {
    if (profilesData?.default_profiles && profilesData.default_profiles.length > 0) {
      setSelectedProfiles(profilesData.default_profiles);
    }
  }, [profilesData?.default_profiles]);

  const resetForm = () => {
    setFile(null);
    setValidationError(null);
    setUploadProgress(null);
    setIsDragging(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      if (createJobMutation.isPending && abortRef.current) {
        abortRef.current.abort();
      }
      resetForm();
      setNewJobOpen(false);
    }
  };

  const validateAndSetFile = (candidate: File | null) => {
    setValidationError(null);
    if (!candidate) return;

    const ext = '.' + (candidate.name.split('.').pop()?.toLowerCase() || '');
    if (!allowedExtensions.includes(ext)) {
      setValidationError(
        `Unsupported file format "${ext}". Allowed extensions: ${allowedExtensions.join(', ')}`
      );
      return;
    }

    if (candidate.size === 0) {
      setValidationError('Selected file is empty (0 bytes).');
      return;
    }

    if (candidate.size > maxUploadBytes) {
      setValidationError(
        `File size (${formatBytes(candidate.size)}) exceeds the ${formatBytes(maxUploadBytes)} maximum upload limit.`
      );
      return;
    }

    setFile(candidate);
  };

  const toggleProfile = (name: string) => {
    setSelectedProfiles((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0] || null;
    validateAndSetFile(droppedFile);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setValidationError('Please select a source video file to upload.');
      return;
    }
    if (selectedProfiles.length === 0) {
      setValidationError('Select at least one target resolution profile.');
      return;
    }

    setValidationError(null);
    const controller = new AbortController();
    abortRef.current = controller;
    setUploadProgress({ loaded: 0, total: file.size, percent: 0 });

    try {
      const job = await createJobMutation.mutateAsync({
        file,
        profiles: selectedProfiles,
        signal: controller.signal,
        onUploadProgress: (progress) => setUploadProgress(progress),
      });
      toast.success('Transcoding job queued', {
        description: `${job.original_filename} · ${job.profiles.join(', ')}`,
      });
      resetForm();
      setNewJobOpen(false);
      navigate(`/jobs/${job.id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create transcoding job';
      if (message.toLowerCase().includes('canceled') || message.toLowerCase().includes('aborted')) {
        toast.info('Upload canceled');
      } else {
        setValidationError(message);
        toast.error('Upload failed', { description: message });
      }
      setUploadProgress(null);
    } finally {
      abortRef.current = null;
    }
  };

  const fileExt = file ? file.name.split('.').pop()?.toUpperCase() || 'VIDEO' : '';
  const isUploading = createJobMutation.isPending;

  return (
    <Dialog open={newJobOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Film className="h-4 w-4 text-primary" />
            New Transcoding Job
          </DialogTitle>
          <DialogDescription>
            Upload a source video file and choose output encoding profiles. FFprobe will validate
            streams before dispatching worker tasks.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {validationError ? (
            <Alert variant="destructive" className="border-destructive/40 bg-destructive/10 py-2.5">
              <AlertDescription className="text-xs text-foreground">
                {validationError}
              </AlertDescription>
            </Alert>
          ) : null}

          {/* Dropzone / File preview */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept={allowedExtensions.join(',')}
              className="hidden"
              onChange={(e) => validateAndSetFile(e.target.files?.[0] || null)}
              disabled={isUploading}
            />

            {!file ? (
              <div
                role="button"
                tabIndex={0}
                onClick={() => !isUploading && fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !isUploading) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={cn(
                  'flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed px-6 py-8 text-center transition-colors',
                  isDragging
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-surface hover:border-border-hover hover:bg-surface-elevated/60'
                )}
              >
                <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-md border border-border bg-surface-elevated text-muted-foreground">
                  <UploadCloud className="h-5 w-5 text-primary" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  Drop source video here, or click to browse
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Supports {allowedExtensions.join(', ')} up to {formatBytes(maxUploadBytes)}
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-surface p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-border bg-surface-elevated">
                    <FileVideo className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {file.name}
                      </span>
                      <Badge variant="neutral" className="font-mono text-[10px]">
                        {fileExt}
                      </Badge>
                    </div>
                    <p className="font-mono text-xs text-muted-foreground">
                      {formatBytes(file.size)}
                    </p>
                  </div>
                </div>
                {!isUploading ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    aria-label="Remove selected file"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                ) : null}
              </div>
            )}
          </div>

          {/* Target Resolution Selection */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-foreground">
                Target Profiles ({selectedProfiles.length} selected)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => setSelectedProfiles(availableProfiles.map((p) => p.name))}
                  className="text-[11px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                >
                  Select all
                </button>
                <span className="text-border">·</span>
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() =>
                    setSelectedProfiles(
                      profilesData?.default_profiles || ['720p', '480p', '360p']
                    )
                  }
                  className="text-[11px] text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
                >
                  Defaults
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {availableProfiles.map((profile) => {
                const selected = selectedProfiles.includes(profile.name);
                return (
                  <button
                    key={profile.name}
                    type="button"
                    disabled={isUploading}
                    onClick={() => toggleProfile(profile.name)}
                    className={cn(
                      'flex items-start justify-between rounded-md border p-2.5 text-left transition-colors disabled:opacity-60',
                      selected
                        ? 'border-primary/60 bg-primary/10'
                        : 'border-border bg-surface hover:border-border-hover hover:bg-surface-elevated/50'
                    )}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-semibold text-foreground">
                          {profile.name}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {profile.height}p
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-muted-foreground">
                        {profile.video_bitrate} video · {profile.audio_bitrate} audio
                      </div>
                    </div>
                    <CheckCircle2
                      className={cn(
                        'h-4 w-4 shrink-0 transition-opacity',
                        selected ? 'text-primary opacity-100' : 'text-muted-foreground opacity-25'
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upload progress bar */}
          {uploadProgress ? (
            <div className="space-y-1.5 rounded-md border border-border bg-surface p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">
                  {uploadProgress.percent < 100
                    ? 'Uploading source video...'
                    : 'Probing streams with FFprobe & queuing tasks...'}
                </span>
                <span className="font-mono font-medium tabular-nums text-foreground">
                  {uploadProgress.percent}%
                </span>
              </div>
              <Progress value={uploadProgress.percent} className="h-1.5" />
              <div className="flex justify-between font-mono text-[10px] text-muted-foreground">
                <span>
                  {formatBytes(uploadProgress.loaded)} / {formatBytes(uploadProgress.total)}
                </span>
              </div>
            </div>
          ) : null}

          <DialogFooter className="gap-2 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              {isUploading ? 'Cancel upload' : 'Cancel'}
            </Button>
            <Button
              type="submit"
              disabled={!file || selectedProfiles.length === 0 || isUploading}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Uploading...
                </>
              ) : (
                'Start transcoding'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
