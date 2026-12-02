'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import {
  Bell,
  Calendar,
  BookOpen,
  Coins,
  AlertTriangle,
  MessageCircle,
  Inbox,
  CheckCheck,
} from 'lucide-react';
import { showSystemNotification, playNotificationChime } from '@/components/NotificationManager';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  timeLabel?: string;
  tone: 'warning' | 'danger' | 'lesson' | 'homework' | 'message' | 'lead';
  href: string;
}

interface NotificationBellProps {
  role: string;
  userId: string;
  balance: number;
  unreadMessagesCount: number;
  cabinetUrl: string;
  messengerUrl: string;
  pathname: string;
}

export default function NotificationBell({
  role,
  userId,
  balance,
  unreadMessagesCount,
  cabinetUrl,
  messengerUrl,
  pathname,
}: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [pushPerm, setPushPerm] = useState<string>('default');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('Notification' in window) {
      setPushPerm(Notification.permission);
    }
    try {
      const raw = localStorage.getItem('aida_read_notifs');
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) setReadIds(new Set(arr));
      }
    } catch {}
  }, []);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) {
      document.addEventListener('pointerdown', onPointerDown);
      document.addEventListener('keydown', onKeyDown);
    }
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const loadNotifications = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const next: NotificationItem[] = [];

      // 1. Balance alerts for students
      if (role === 'student') {
        if (balance <= 0) {
          next.push({
            id: `bal-zero-${balance}`,
            title: 'У вас осталось 0 уроков',
            description: 'Пополните абонемент, чтобы записываться на новые занятия',
            tone: 'danger',
            href: cabinetUrl,
          });
        } else if (balance <= 2) {
          next.push({
            id: `bal-low-${balance}`,
            title: `Осталось мало уроков: ${balance}`,
            description: 'Рекомендуем заранее продлить абонемент',
            tone: 'warning',
            href: cabinetUrl,
          });
        }
      }

      // 2. Unread chat messages
      if (unreadMessagesCount > 0) {
        next.push({
          id: `msg-unread-${unreadMessagesCount}`,
          title: `Новые сообщения (${unreadMessagesCount})`,
          description: 'Откройте мессенджер, чтобы прочитать',
          tone: 'message',
          href: messengerUrl,
        });
      }

      // 3. Lessons (upcoming/active)
      const lessonsQuery =
        role === 'teacher' || role === 'admin'
          ? `/api/lessons?teacherPublicId=${encodeURIComponent(userId)}`
          : `/api/lessons?studentPublicId=${encodeURIComponent(userId)}`;

      const [lessonsRes, hwRes, leadsRes] = await Promise.all([
        fetch(lessonsQuery, { cache: 'no-store' }).catch(() => null),
        role === 'student'
          ? fetch(`/api/homework?studentPublicId=${encodeURIComponent(userId)}`, { cache: 'no-store' }).catch(() => null)
          : fetch('/api/homework', { cache: 'no-store' }).catch(() => null),
        role === 'teacher' || role === 'admin'
          ? fetch('/api/trial-request', { cache: 'no-store' }).catch(() => null)
          : Promise.resolve(null),
      ]);

      if (lessonsRes?.ok) {
        const lData = await lessonsRes.json().catch(() => null);
        const lessons = Array.isArray(lData?.lessons) ? lData.lessons : [];
        lessons
          .filter((l: any) => l.status === 'active' || l.status === 'pending')
          .slice(0, 3)
          .forEach((l: any) => {
            const dt = l.scheduled_for || l.scheduled_at || l.started_at;
            const timeLabel = dt
              ? new Date(dt).toLocaleString('ru-RU', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : 'Скоро';
            next.push({
              id: `lesson-${l.id}-${l.status}`,
              title: l.status === 'active' ? `Идёт урок: ${l.topic || 'Занятие'}` : `Назначен урок: ${l.topic || 'Занятие'}`,
              description:
                role === 'student'
                  ? `Педагог: ${l.teacher_name || 'Преподаватель центра'}`
                  : `Ученик: ${l.student_name || 'Ученик'}`,
              timeLabel,
              tone: 'lesson',
              href: l.room_token ? `/room/${l.room_token}` : cabinetUrl,
            });
          });
      }

      if (hwRes?.ok) {
        const hData = await hwRes.json().catch(() => null);
        const hws = Array.isArray(hData?.homework) ? hData.homework : [];
        if (role === 'student') {
          hws
            .filter((h: any) => h.status === 'assigned')
            .slice(0, 2)
            .forEach((h: any) => {
              next.push({
                id: `hw-${h.id}`,
                title: `Новое ДЗ: ${h.title || 'Задание'}`,
                description: 'Откройте задание, чтобы выполнить его',
                tone: 'homework',
                href: `/student/homework?studentId=${encodeURIComponent(userId)}`,
              });
            });
        } else {
          hws
            .filter((h: any) => h.status === 'submitted')
            .slice(0, 2)
            .forEach((h: any) => {
              next.push({
                id: `hw-sub-${h.id}`,
                title: `ДЗ на проверку: ${h.title || 'Задание'}`,
                description: 'Ученик отправил решение',
                tone: 'homework',
                href: '/teacher/homework',
              });
            });
        }
      }

      if (leadsRes?.ok) {
        const ldData = await leadsRes.json().catch(() => null);
        const leads = Array.isArray(ldData?.leads) ? ldData.leads : [];
        leads
          .filter((l: any) => l.status === 'new')
          .slice(0, 2)
          .forEach((l: any) => {
            next.push({
              id: `lead-${l.id}`,
              title: `Новая заявка: ${l.parentName || 'С сайта'}`,
              description: l.selectedSubject || 'Пробное занятие',
              tone: 'lead',
              href: cabinetUrl,
            });
          });
      }

      setItems(next);
    } finally {
      setLoading(false);
    }
  }, [role, userId, balance, unreadMessagesCount, cabinetUrl, messengerUrl]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const unreadCount = items.filter((i) => !readIds.has(i.id)).length;

  const markAllRead = () => {
    const updated = new Set(readIds);
    items.forEach((i) => updated.add(i.id));
    setReadIds(updated);
    try {
      localStorage.setItem('aida_read_notifs', JSON.stringify(Array.from(updated).slice(-50)));
    } catch {}
  };

  const handleEnablePush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setPushPerm(perm);
    if (perm === 'granted') {
      playNotificationChime();
      await showSystemNotification({
        title: '🔔 Уведомления включены!',
        body: 'Вы будете получать оповещения о новых уроках и сообщениях.',
        url: pathname || '/',
      });
    }
  };

  const renderIcon = (tone: NotificationItem['tone']) => {
    switch (tone) {
      case 'danger':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'warning':
        return <Coins className="w-4 h-4 text-amber-600" />;
      case 'lesson':
        return <Calendar className="w-4 h-4 text-[#FF782C]" />;
      case 'homework':
        return <BookOpen className="w-4 h-4 text-[#7A4CE0]" />;
      case 'message':
        return <MessageCircle className="w-4 h-4 text-[#5C8519]" />;
      case 'lead':
        return <Inbox className="w-4 h-4 text-[#FF782C]" />;
    }
  };

  const iconBg = (tone: NotificationItem['tone']) => {
    switch (tone) {
      case 'danger':
        return 'bg-rose-50';
      case 'warning':
        return 'bg-amber-50';
      case 'lesson':
      case 'lead':
        return 'bg-[#FFF1E4]';
      case 'homework':
        return 'bg-[#EDE6FF]';
      case 'message':
        return 'bg-[#EAF7DF]';
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => {
          const nextOpen = !open;
          setOpen(nextOpen);
          if (nextOpen) loadNotifications();
        }}
        title="Уведомления"
        aria-label="Уведомления"
        className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-all duration-140 border shadow-2xs active:scale-95 cursor-pointer shrink-0 bg-white hover:bg-[#FFF9F3] text-coralAccent border-[#EADBCC] hover:border-coralAccent/70 hover:shadow-xs"
      >
        <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 text-coralAccent" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 px-1 min-w-[18px] h-[18px] rounded-full bg-[#FF6B2C] text-white text-[10px] font-black flex items-center justify-center border-2 border-white shadow-xs leading-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2.5 w-80 sm:w-96 bg-white rounded-[22px] border border-[#F2E2D0] shadow-[0_16px_40px_rgba(25,37,65,0.14)] p-3 z-50 animate-in fade-in zoom-in-95 duration-150 origin-top-right space-y-2.5">
          <div className="flex items-center justify-between px-1 pb-2 border-b border-[#F5EBE0]">
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-[#192541]">Уведомления</span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-black bg-[#FFF1E4] text-[#E6631B] px-2 py-0.5 rounded-full">
                  {unreadCount} новых
                </span>
              )}
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={markAllRead}
                className="text-[11px] font-bold text-[#6E7891] hover:text-[#192541] inline-flex items-center gap-1 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Прочитано</span>
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto space-y-1.5 pr-0.5">
            {loading && items.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#8A95A8]">Загрузка...</div>
            ) : items.length === 0 ? (
              <div className="py-6 text-center space-y-1">
                <p className="text-xs font-bold text-[#192541]">Пока нет новых уведомлений</p>
                <p className="text-[11px] text-[#8A95A8]">
                  Здесь появятся новые уроки, домашние задания и изменения баланса.
                </p>
              </div>
            ) : (
              items.map((item) => {
                const isUnread = !readIds.has(item.id);
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => {
                      const next = new Set(readIds);
                      next.add(item.id);
                      setReadIds(next);
                      setOpen(false);
                    }}
                    className={`flex items-start gap-2.5 p-2.5 rounded-2xl transition-colors ${
                      isUnread ? 'bg-[#FFF8F0] hover:bg-[#FFF0E0]' : 'hover:bg-[#FAF7F3]'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${iconBg(item.tone)}`}>
                      {renderIcon(item.tone)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-[#192541] truncate">{item.title}</span>
                        {isUnread && <span className="w-2 h-2 rounded-full bg-[#FF782C] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-[#6E7891] truncate mt-0.5">{item.description}</p>
                      {item.timeLabel && (
                        <span className="text-[10px] font-bold text-[#8A95A8] mt-0.5 block">
                          {item.timeLabel}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })
            )}
          </div>

          {pushPerm !== 'granted' && (
            <div className="pt-2 border-t border-[#F5EBE0] flex items-center justify-between gap-2 px-1">
              <span className="text-[11px] text-[#6E7891]">Push в браузере выключены</span>
              <button
                type="button"
                onClick={handleEnablePush}
                className="text-[11px] font-black text-[#FF782C] hover:underline cursor-pointer"
              >
                Включить
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
