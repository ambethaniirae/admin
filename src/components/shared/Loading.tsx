import { Loader2 } from 'lucide-react';

interface LoadingProps {
  label?: string;
  fullScreen?: boolean;
}

export function Loading({ label = 'Loading...', fullScreen = false }: LoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-3 text-slate-500 ${
        fullScreen ? 'min-h-screen bg-slate-50' : 'py-16'
      }`}
    >
      <Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
