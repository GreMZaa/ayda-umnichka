'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { reportClientError } from '@/lib/errorTracker';

export default function ErrorMonitoringProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  useEffect(() => {
    const isNoiseError = (src?: string, msg?: string, stack?: string) => {
      const combined = `${src || ''} ${msg || ''} ${stack || ''}`;
      return (
        combined.includes('ResizeObserver') ||
        combined.includes('chrome-extension://') ||
        combined.includes('moz-extension://') ||
        combined.includes('safari-extension://') ||
        combined.includes('eppiocemhmnlbhjplcgkofciiegomcon') ||
        combined.includes("reading 'M_ID'")
      );
    };

    // 1. Global unhandled error listener
    const handleError = (event: ErrorEvent) => {
      if (isNoiseError(event.filename, event.message, event.error?.stack)) {
        return;
      }

      reportClientError(event.error || new Error(event.message), {
        path: pathname,
        component: 'WindowOnError',
        additional: {
          filename: event.filename,
          lineno: event.lineno,
          colno: event.colno,
        },
      });
    };

    // 2. Global unhandled promise rejection listener
    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg = reason?.message || String(reason || '');
      const stack = String(reason?.stack || '');
      if (isNoiseError('', msg, stack)) {
        return;
      }

      reportClientError(reason || new Error('Unhandled Promise Rejection'), {
        path: pathname,
        component: 'UnhandledPromiseRejection',
      });
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleRejection);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleRejection);
    };
  }, [pathname]);

  return <>{children}</>;
}
