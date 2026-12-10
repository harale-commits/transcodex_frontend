import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-md border border-border bg-surface-elevated">
        <Compass className="h-5 w-5 text-muted-foreground" />
      </div>
      <h1 className="text-lg font-semibold text-foreground">Route not found</h1>
      <p className="mt-1 max-w-sm text-xs text-muted-foreground">
        The requested dashboard page does not exist or may have moved.
      </p>
      <Button asChild size="sm" className="mt-5">
        <Link to="/">
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to Overview
        </Link>
      </Button>
    </div>
  );
}
