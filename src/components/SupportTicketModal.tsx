'use client';

import React, { useEffect, useState } from 'react';
import { X, Send, CheckCircle2, LifeBuoy, Loader2, AlertCircle } from 'lucide-react';

export interface OpenTicketDetail {
  category?: 'call' | 'bug' | 'access' | 'question';
  subject?: string;
  description?: string;
  roomToken?: string;
  diagnostics?: Record<string, any> | null;
}

const CATEGORIES = [
  { id: 'call' as const, label: 'Видеозвонок / Доска' },
  { id: 'bug' as const, label: 'Ошибка на сайте' },
  { id: 'access' as const, label: 'Вход / Баланс' },
  { id: 'question' as const, label: 'Вопрос' },
];

export function openSupportTicketModal(detail: OpenTicketDetail = {}) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('aida-open-ticket', { detail }));
  }
}

export default function SupportTicketModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState<'call' | 'bug' | 'access' | 'question'>('bug');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [contact, setContact] = useState('');
  const [roomToken, setRoomToken] = useState<string | null>(null);
  const [diagnostics, setDiagnostics] = useState<Record<string, any> | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCode, setCreatedCode] = useState<string | null>(null);

  useEffect(() => {
    const handleOpen = (e: Event) => {
      const detail = ((e as CustomEvent)?.detail || {}) as OpenTicketDetail;
      setCategory(detail.category || (window.location.pathname.startsWith('/room') ? 'call' : 'bug'));
      setSubject(detail.subject || '');
      setDescription(detail.description || '');
      setRoomToken(detail.roomToken || null);
      setDiagnostics(detail.diagnostics || null);
      setError(null);
      setCreatedCode(null);
      setIsOpen(true);
    };

    window.addEventListener('aida-open-ticket', handleOpen);
    return () => window.removeEventListener('aida-open-ticket', handleOpen);
  }, []);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 3) {
      setError('Пожалуйста, опишите проблему (минимум 3 символа).');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const userId =
        localStorage.getItem('aida_auth_user_id') ||
        localStorage.getItem('aida_user_id') ||
        localStorage.getItem('aida_user_public_id') ||
        null;
      const userName =
        localStorage.getItem('aida_full_name') ||
        localStorage.getItem('aida_user_name') ||
        null;
      const userRole = localStorage.getItem('aida_active_role') || null;

      const autoDiagnostics = {
        ...(diagnostics || {}),
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : '',
        viewport: typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '',
      };

      const res = await fetch('/api/tickets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          subject: subject.trim() || CATEGORIES.find((c) => c.id === category)?.label || 'Тикет',
          description: description.trim(),
          contact: contact.trim() || null,
          userId,
          userName,
          userRole,
          pageUrl: typeof window !== 'undefined' ? window.location.pathname + window.location.search : '/',
          roomToken,
          diagnostics: autoDiagnostics,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || 'Не удалось отправить тикет');
      }

      setCreatedCode(data.ticketCode || 'T-OK');
    } catch (err: any) {
      setError(err?.message || 'Ошибка отправки');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[130] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150 select-auto">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#F2DECE] shadow-2xl overflow-hidden text-[#161F38]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#FFF7EE] border-b border-[#F2DECE] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-[#FFEDE0] text-[#FF782C] flex items-center justify-center shrink-0">
              <LifeBuoy className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base leading-tight">Тикет в техподдержку</h3>
              <p className="text-[11px] text-[#6B758E]">Заявка сразу придёт в Telegram</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="p-1.5 text-[#8A95A8] hover:text-[#161F38] rounded-full hover:bg-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {createdCode ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#EAF7CF] text-[#5C8519] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <div className="text-xs font-extrabold text-[#5C8519]">Тикет #{createdCode} создан</div>
              <h4 className="text-lg font-black">Спасибо! Мы получили обращение</h4>
              <p className="text-xs text-[#6B758E]">
                Технические данные и описание переданы команде разработки.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF8433] to-[#FF6C1A] text-white font-black text-xs sm:text-sm cursor-pointer"
            >
              Закрыть
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
            <div>
              <label className="text-xs font-extrabold block mb-1.5">Категория</label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                      category === c.id
                        ? 'bg-[#FF782C] text-white border-[#FF782C]'
                        : 'bg-[#FFF8F1] text-[#161F38]/80 border-[#F2DECE] hover:border-[#FF895C]'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-extrabold block mb-1">Тема (кратко)</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Например: Пропал звук на уроке"
                className="w-full bg-[#FFF8F1] border border-[#EADBCC] focus:border-[#FF782C] rounded-xl px-3.5 py-2 text-sm sm:text-xs font-semibold outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold block mb-1">
                Что случилось? <span className="text-red-500">*</span>
              </label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Опишите проблему или шаги, после которых она появилась..."
                className="w-full bg-[#FFF8F1] border border-[#EADBCC] focus:border-[#FF782C] rounded-xl p-3 text-sm sm:text-xs outline-none resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-extrabold block mb-1">Контакт для ответа (необязательно)</label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Телефон или @telegram"
                className="w-full bg-[#FFF8F1] border border-[#EADBCC] focus:border-[#FF782C] rounded-xl px-3.5 py-2 text-sm sm:text-xs outline-none"
              />
            </div>

            {diagnostics && (
              <div className="text-[11px] font-semibold text-[#5C8519] bg-[#F0F9E4] border border-[#CBE29A] rounded-xl px-3 py-2">
                ✓ Логи диагностики звонка будут прикреплены автоматически
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#FF8433] to-[#FF6C1A] hover:from-[#FF7521] hover:to-[#EF5D0B] disabled:opacity-60 text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{submitting ? 'Отправка...' : 'Отправить тикет'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
