'use client';

import React, { useEffect } from 'react';
import { AlertTriangle, RefreshCw, LifeBuoy } from 'lucide-react';
import { reportClientError } from '@/lib/errorTracker';
import { openSupportTicketModal } from '@/components/SupportTicketModal';

export default function GlobalSegmentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    reportClientError(error, {
      component: 'NextErrorBoundary',
      additional: error?.digest ? { digest: error.digest } : undefined,
    });
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4 bg-[#FFF6EC] text-[#192541]">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#F2DEC9] p-6 sm:p-8 text-center shadow-lg space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-black">Что-то пошло не так</h2>
          <p className="text-xs sm:text-sm text-[#6B758E]">
            Отчёт об этой ошибке уже автоматически отправлен команде разработки.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="flex-1 py-3 px-4 rounded-full bg-gradient-to-r from-[#FF8433] to-[#FF6C1A] text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Попробовать снова</span>
          </button>
          <button
            type="button"
            onClick={() =>
              openSupportTicketModal({
                category: 'bug',
                subject: 'Сбой страницы',
                description: error?.message || 'Произошла ошибка при открытии страницы',
              })
            }
            className="flex-1 py-3 px-4 rounded-full bg-[#FFF8F1] border border-[#EADBCC] text-[#192541] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <LifeBuoy className="w-4 h-4 text-[#FF782C]" />
            <span>Написать тикет</span>
          </button>
        </div>
      </div>
    </div>
  );
}
