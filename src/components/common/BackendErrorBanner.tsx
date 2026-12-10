import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

interface BackendErrorBannerProps {
  error?: Error | null;
  onRetry?: () => void;
  title?: string;
}

export function BackendErrorBanner({
  error,
  onRetry,
  title = 'TranscodeX API unavailable',
}: BackendErrorBannerProps) {
  const message =
    error?.message ||
    'Unable to connect to TranscodeX API. Verify that the backend and Redis services are running.';

  return (
    <Alert variant="destructive" className="border-destructive/40 bg-destructive/10 text-foreground">
      <AlertTriangle className="h-4 w-4 text-destructive" />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <AlertTitle className="text-sm font-medium text-foreground">{title}</AlertTitle>
          <AlertDescription className="mt-0.5 text-xs text-muted-foreground">
            {message}
          </AlertDescription>
        </div>
        {onRetry ? (
          <Button
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="shrink-0 border-destructive/40 hover:bg-destructive/20"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        ) : null}
      </div>
    </Alert>
  );
}
