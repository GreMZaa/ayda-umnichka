'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Coins,
  GraduationCap,
  Inbox,
  Mail,
  Plus,
  Users,
  Video,
  Zap,
} from 'lucide-react';

export type AdminTabKey =
  | 'overview'
  | 'leads'
  | 'lessons'
  | 'students'
  | 'teachers'
  | 'homework'
  | 'bindings'
  | 'livekit';

interface AdminOverviewProps {
  leads: Array<{
    id: string;
    parentName: string;
    childName?: string;
    selectedSubject?: string;
    status: string;
    createdAt?: string;
  }>;
  lessons: Array<{
    id: string;
    room_token: string;
    topic: string;
    teacher_name?: string | null;
    teacher_id?: string | null;
    student_name?: string | null;
    status: string;
    started_at?: string | null;
    scheduled_at?: string | null;
    created_at?: string | null;
  }>;
  students: Array<{
    public_id: string;
    full_name: string | null;
    balance_lessons: number;
  }>;
  teachers: Array<{
    public_id: string;
    full_name: string | null;
    email?: string | null;
  }>;
  homeworkList: Array<{
    id: string;
    title: string;
    student_public_id?: string | null;
    status: string;
    created_at?: string | null;
  }>;
  onSelectTab: (tab: AdminTabKey) => void;
  onOpenHomeworkModal: () => void;
  onOpenScheduleModal: () => void;
  onOpenBindModal: () => void;
  onOpenBalanceModal: () => void;
}

function cleanName(name?: string | null): string {
  if (!name) return 'Без имени';
  return name.replace(/\s*\(.*?\)$/, '').trim() || name;
}

function formatShortTime(iso?: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

function formatLeadTime(iso?: string | null): string {
  if (!iso) return 'Недавно';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Недавно';
  const now = new Date();
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  return isToday ? `Сегодня, ${time}` : d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }) + `, ${time}`;
}

export default function AdminOverviewDashboard({
  leads,
  lessons,
  students,
  teachers,
  homeworkList,
  onSelectTab,
  onOpenHomeworkModal,
  onOpenScheduleModal,
  onOpenBindModal,
  onOpenBalanceModal,
}: AdminOverviewProps) {
  const newLeadsCount = useMemo(() => leads.filter((l) => l.status === 'new').length, [leads]);
  const scheduledLessonsCount = useMemo(
    () => lessons.filter((l) => l.status === 'active' || l.status === 'pending').length,
    [lessons]
  );
  const completedLessonsCount = useMemo(
    () => lessons.filter((l) => l.status === 'completed').length,
    [lessons]
  );
  const totalBalanceLessons = useMemo(
    () => students.reduce((acc, s) => acc + (s.balance_lessons || 0), 0),
    [students]
  );
  const activeHomeworkCount = useMemo(
    () => homeworkList.filter((h) => h.status !== 'completed').length,
    [homeworkList]
  );

  // 7-day bar chart (Пн..Вс) from real lessons
  const weeklyBars = useMemo(() => {
    const labels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const counts = [0, 0, 0, 0, 0, 0, 0];
    lessons.forEach((l) => {
      const raw = l.scheduled_at || l.started_at || l.created_at;
      if (!raw) return;
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) return;
      const jsDay = d.getDay(); // 0=Sun..6=Sat
      const idx = jsDay === 0 ? 6 : jsDay - 1;
      counts[idx] += 1;
    });
    const maxVal = Math.max(...counts, 1);
    const todayJs = new Date().getDay();
    const todayIdx = todayJs === 0 ? 6 : todayJs - 1;

    return labels.map((label, idx) => ({
      label,
      count: counts[idx],
      pct: Math.max(12, Math.round((counts[idx] / maxVal) * 100)),
      isHighlight: idx === todayIdx || counts[idx] === maxVal,
    }));
  }, [lessons]);

  // Donut stats for teacher occupancy
  const occupancy = useMemo(() => {
    const total = Math.max(lessons.length, 1);
    const activePct = Math.min(100, Math.round((scheduledLessonsCount / total) * 100));
    const completedPct = Math.min(100 - activePct, Math.round((completedLessonsCount / total) * 100));
    const freePct = Math.max(0, 100 - activePct - completedPct);
    const displayLoad = lessons.length === 0 ? 0 : Math.max(activePct, Math.round(((scheduledLessonsCount + completedLessonsCount) / total) * 100));
    return {
      loadPct: displayLoad,
      activePct: lessons.length === 0 ? 0 : activePct,
      completedPct: lessons.length === 0 ? 0 : completedPct,
      freePct: lessons.length === 0 ? 100 : freePct,
    };
  }, [lessons.length, scheduledLessonsCount, completedLessonsCount]);

  // Upcoming / active lessons (up to 3)
  const upcomingLessons = useMemo(() => {
    return lessons
      .filter((l) => l.status === 'active' || l.status === 'pending')
      .slice(0, 3);
  }, [lessons]);

  // Teacher lesson counts
  const teacherCards = useMemo(() => {
    return teachers.slice(0, 3).map((t) => {
      const tName = cleanName(t.full_name);
      const count = lessons.filter(
        (l) =>
          l.teacher_id === t.public_id ||
          (l.teacher_name && l.teacher_name.toLowerCase().includes(tName.split(' ')[0].toLowerCase()))
      ).length;
      return {
        ...t,
        displayName: tName,
        lessonCount: count,
      };
    });
  }, [teachers, lessons]);

  // Latest notifications built from real activity
  const recentNotifications = useMemo(() => {
    const items: Array<{
      id: string;
      title: string;
      subtitle: string;
      time: string;
      tone: 'green' | 'orange' | 'purple';
      ts: number;
    }> = [];

    leads.slice(0, 2).forEach((l) => {
      const ts = l.createdAt ? new Date(l.createdAt).getTime() : 0;
      items.push({
        id: `lead-${l.id}`,
        title: 'Новая заявка с сайта',
        subtitle: `${l.parentName}${l.childName ? ` • ${l.childName}` : ''}`,
        time: formatShortTime(l.createdAt),
        tone: 'purple',
        ts,
      });
    });

    lessons.slice(0, 2).forEach((l) => {
      const raw = l.scheduled_at || l.started_at || l.created_at;
      const ts = raw ? new Date(raw).getTime() : 0;
      items.push({
        id: `lesson-${l.id}`,
        title: l.status === 'completed' ? 'Занятие завершено' : 'Занятие в расписании',
        subtitle: `${l.topic || 'Индивидуальное занятие'} • ${cleanName(l.student_name)}`,
        time: formatShortTime(raw),
        tone: l.status === 'completed' ? 'green' : 'orange',
        ts,
      });
    });

    return items.sort((a, b) => b.ts - a.ts).slice(0, 3);
  }, [leads, lessons]);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const activeStroke = (occupancy.loadPct / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Row 1: Hero Banner + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Hero Banner */}
        <div className="lg:col-span-7 bg-gradient-to-r from-[#FFF0DC] via-[#FFF6EC] to-[#FCE9D4] rounded-[24px] border border-[#F3DFCA] px-5 py-4 sm:px-7 sm:py-5 flex items-center justify-between gap-4 shadow-[0_6px_24px_rgba(25,37,65,0.03)] overflow-hidden relative">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <img
              src="/images/landing/owl-glasses-books.webp"
              alt="Сова АйДаУмничка"
              className="w-20 h-20 sm:w-24 sm:h-24 object-contain shrink-0 drop-shadow-sm select-none"
            />
            <div className="min-w-0">
              <h2 className="text-xl sm:text-2xl font-black text-[#192541] leading-tight tracking-tight">
                Управление центром
                <br />
                «АйДаУмничка»
              </h2>
              <div className="flex items-center gap-2 mt-2 text-xs font-bold text-[#6E7891]">
                <span className="w-2 h-2 rounded-full bg-[#7AC142] shrink-0" />
                <span className="truncate">Тольятти • Онлайн и офлайн-занятия</span>
              </div>
            </div>
          </div>

          <img
            src="/images/landing/course-logic.webp?v=2"
            alt="Учебные материалы"
            className="hidden sm:block w-24 h-24 object-contain shrink-0 opacity-95 select-none"
          />
        </div>

        {/* Quick Actions */}
        <div className="lg:col-span-5 bg-white rounded-[24px] border border-[#F2E2D0] p-5 shadow-[0_6px_24px_rgba(25,37,65,0.03)] flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-[#FF9900] fill-[#FF9900]" />
            <h3 className="text-sm font-black text-[#192541]">Быстрые действия</h3>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenHomeworkModal}
              className="h-10 rounded-full bg-[#EDE6FF] hover:bg-[#E1D7FF] text-[#4A2B87] text-xs font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Добавить ДЗ</span>
            </button>
            <button
              type="button"
              onClick={onOpenScheduleModal}
              className="h-10 rounded-full bg-gradient-to-r from-[#FF8433] to-[#FF6A1A] hover:from-[#FF7622] hover:to-[#EF5B0B] text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-[0_6px_14px_rgba(255,116,33,0.28)] transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Назначить урок</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('leads')}
              className="h-10 rounded-full bg-[#ECF9C7] hover:bg-[#E0F3AF] text-[#355411] text-xs font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Заявки / Ученики</span>
            </button>
            <button
              type="button"
              onClick={onOpenBalanceModal}
              className="h-10 rounded-full bg-[#FBF5EE] hover:bg-[#F3E9DD] text-[#192541] border border-[#EDE0D1] text-xs font-black flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5 text-[#D9822B]" />
              <span>Баланс уроков</span>
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: 6 KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <button
          type="button"
          onClick={() => onSelectTab('leads')}
          className="bg-white rounded-[20px] border border-[#F2E2D0] p-4 text-left hover:border-[#FF9D5C] hover:shadow-md transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FFF1E4] text-[#F47B2B] flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#6E7891] truncate">Заявки с сайта</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-[#192541]">{leads.length}</span>
              {newLeadsCount > 0 && (
                <span className="text-[10px] font-black bg-[#EAF7DF] text-[#5B8E23] px-1.5 py-0.5 rounded-full">
                  +{newLeadsCount}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#8A94A8] mt-0.5">Новых в работе</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('lessons')}
          className="bg-white rounded-[20px] border border-[#F2E2D0] p-4 text-left hover:border-[#FF9D5C] hover:shadow-md transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FFEFE8] text-[#E8603C] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#6E7891] truncate">Уроки в центре</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-[#192541]">{lessons.length}</span>
              {scheduledLessonsCount > 0 && (
                <span className="text-[10px] font-black bg-[#EAF7DF] text-[#5B8E23] px-1.5 py-0.5 rounded-full">
                  +{scheduledLessonsCount}
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#8A94A8] mt-0.5">Запланировано</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('students')}
          className="bg-white rounded-[20px] border border-[#F2E2D0] p-4 text-left hover:border-[#FF9D5C] hover:shadow-md transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#ECF8E5] text-[#5C9E28] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#6E7891] truncate">Ученики</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-[#192541]">{students.length}</span>
              <span className="text-[10px] font-black bg-[#EAF7DF] text-[#5B8E23] px-1.5 py-0.5 rounded-full">
                актив
              </span>
            </div>
            <div className="text-[11px] text-[#8A94A8] mt-0.5">Активных</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('teachers')}
          className="bg-white rounded-[20px] border border-[#F2E2D0] p-4 text-left hover:border-[#FF9D5C] hover:shadow-md transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F0E9FF] text-[#7A4CE0] flex items-center justify-center shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#6E7891] truncate">Преподаватели</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-[#192541]">{teachers.length}</span>
            </div>
            <div className="text-[11px] text-[#8A94A8] mt-0.5">В команде</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('students')}
          className="bg-white rounded-[20px] border border-[#F2E2D0] p-4 text-left hover:border-[#FF9D5C] hover:shadow-md transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#FFF6DC] text-[#D48A18] flex items-center justify-center shrink-0">
            <Coins className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#6E7891] truncate">Оплачено уроков</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-[#192541]">{totalBalanceLessons}</span>
              <span className="text-[10px] font-black bg-[#EAF7DF] text-[#5B8E23] px-1.5 py-0.5 rounded-full">
                баланс
              </span>
            </div>
            <div className="text-[11px] text-[#8A94A8] mt-0.5">Доступно всего</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('homework')}
          className="bg-white rounded-[20px] border border-[#F2E2D0] p-4 text-left hover:border-[#FF9D5C] hover:shadow-md transition-all cursor-pointer flex items-start gap-3"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F3E9FF] text-[#8E52E5] flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-[#6E7891] truncate">Домашних заданий</div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-2xl font-black text-[#192541]">{homeworkList.length}</span>
            </div>
            <div className="text-[11px] text-[#8A94A8] mt-0.5">{activeHomeworkCount} активных</div>
          </div>
        </button>
      </div>

      {/* Row 3: Lesson Dynamics Chart + Teacher Occupancy Donut + Upcoming Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Bar Chart */}
        <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#F2E2D0] p-5 shadow-[0_4px_20px_rgba(25,37,65,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#FFF2E4] text-[#F47B2B] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-black text-[#192541]">Динамика занятий</h3>
            </div>
            <span className="text-[11px] font-bold text-[#6E7891] bg-[#FBF5EE] border border-[#EDE0D1] px-2.5 py-1 rounded-full">
              За неделю
            </span>
          </div>

          <div className="h-36 flex items-end justify-between gap-2 pt-4 border-b border-[#F3E9DC] pb-2">
            {weeklyBars.map((bar) => (
              <div key={bar.label} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                <span className="text-[10px] font-black text-[#6E7891] opacity-0 group-hover:opacity-100 transition-opacity">
                  {bar.count}
                </span>
                <div
                  style={{ height: `${bar.pct}%` }}
                  className={`w-full max-w-[26px] rounded-t-lg transition-all ${
                    bar.isHighlight ? 'bg-[#7AC142]' : 'bg-[#C4E592] group-hover:bg-[#A6D96A]'
                  }`}
                  title={`${bar.label}: ${bar.count} ур.`}
                />
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2 pt-2">
            {weeklyBars.map((bar) => (
              <span key={bar.label} className="flex-1 text-center text-[11px] font-bold text-[#6E7891]">
                {bar.label}
              </span>
            ))}
          </div>
        </div>

        {/* Donut Chart */}
        <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#F2E2D0] p-5 shadow-[0_4px_20px_rgba(25,37,65,0.03)] flex flex-col justify-between">
          <h3 className="text-sm font-black text-[#192541] mb-3">Занятость преподавателей</h3>
          <div className="flex items-center justify-center gap-6 my-auto">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#EFEAE2"
                  strokeWidth="12"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#7AC142"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${activeStroke} ${circumference}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-black text-[#192541] leading-none">{occupancy.loadPct}%</span>
                <span className="text-[10px] font-bold text-[#6E7891] mt-1">Загрузка</span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7AC142] shrink-0" />
                <span className="font-bold text-[#192541]">Активные — {occupancy.activePct}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C4E592] shrink-0" />
                <span className="font-bold text-[#6E7891]">Проведены — {occupancy.completedPct}%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EFEAE2] shrink-0" />
                <span className="font-bold text-[#8A94A8]">Свободно — {occupancy.freePct}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Lessons */}
        <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#F2E2D0] p-5 shadow-[0_4px_20px_rgba(25,37,65,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#FFF2E4] text-[#F47B2B] flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-black text-[#192541]">Ближайшие занятия</h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('lessons')}
              className="text-xs font-black text-[#FF782C] hover:underline cursor-pointer"
            >
              Все занятия →
            </button>
          </div>

          <div className="space-y-2.5">
            {upcomingLessons.length === 0 ? (
              <div className="text-xs text-[#8A94A8] bg-[#FBF7F2] rounded-2xl p-4 text-center">
                Нет запланированных занятий. Нажмите «+ Назначить урок».
              </div>
            ) : (
              upcomingLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="bg-[#FBF7F2] rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 border border-[#F3E8DB]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-black text-[#192541] bg-white px-2.5 py-1 rounded-xl border border-[#EDE0D1] shrink-0">
                      {formatShortTime(lesson.scheduled_at || lesson.started_at || lesson.created_at)}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#192541] truncate">{lesson.topic || 'Занятие'}</div>
                      <div className="text-[11px] text-[#6E7891] truncate">
                        {cleanName(lesson.student_name)} • {cleanName(lesson.teacher_name)}
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/room/${lesson.room_token}`}
                    className="w-8 h-8 rounded-xl bg-[#EAF4FF] hover:bg-[#D8EBFF] text-[#1D74D8] flex items-center justify-center shrink-0 transition-colors"
                    title="Войти в видеокомнату"
                  >
                    <Video className="w-4 h-4" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Row 4: New Leads + Teachers + Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* New Leads */}
        <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#F2E2D0] p-5 shadow-[0_4px_20px_rgba(25,37,65,0.03)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#FFF2E4] text-[#F47B2B] flex items-center justify-center">
                <Inbox className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-black text-[#192541]">Новые заявки с сайта</h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('leads')}
              className="text-xs font-black text-[#FF782C] hover:underline cursor-pointer"
            >
              Все заявки →
            </button>
          </div>

          <div className="divide-y divide-[#F5EBE0]">
            {leads.length === 0 ? (
              <div className="text-xs text-[#8A94A8] py-4 text-center">Заявок пока нет</div>
            ) : (
              leads.slice(0, 3).map((lead) => (
                <div key={lead.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#F7EBDC] text-[#A2682D] font-black text-xs flex items-center justify-center shrink-0">
                      {lead.parentName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#192541] truncate">{lead.parentName}</div>
                      <div className="text-[11px] text-[#6E7891] truncate">
                        {lead.childName || 'Ребёнок'} • {lead.selectedSubject || 'Пробное'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[11px] text-[#8A94A8]">{formatLeadTime(lead.createdAt)}</span>
                    {lead.status === 'new' && <span className="w-2 h-2 rounded-full bg-[#FF782C]" />}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Teachers */}
        <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#F2E2D0] p-5 shadow-[0_4px_20px_rgba(25,37,65,0.03)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#FFF2E4] text-[#D48A18] flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-black text-[#192541]">Преподаватели</h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('teachers')}
              className="text-xs font-black text-[#FF782C] hover:underline cursor-pointer"
            >
              Все →
            </button>
          </div>

          <div className="divide-y divide-[#F5EBE0]">
            {teacherCards.length === 0 ? (
              <div className="text-xs text-[#8A94A8] py-4 text-center">Преподаватели не найдены</div>
            ) : (
              teacherCards.map((t) => (
                <div key={t.public_id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#EDE6FF] text-[#6039B8] font-black text-xs flex items-center justify-center shrink-0">
                      {t.displayName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#7AC142] shrink-0" />
                        <span className="text-xs font-black text-[#192541] truncate">{t.displayName}</span>
                      </div>
                      <div className="text-[11px] text-[#6E7891] truncate">Педагог центра • @{t.public_id}</div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-black text-[#192541] leading-none">{t.lessonCount}</div>
                    <div className="text-[10px] text-[#8A94A8]">уроков</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="lg:col-span-4 bg-white rounded-[22px] border border-[#F2E2D0] p-5 shadow-[0_4px_20px_rgba(25,37,65,0.03)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-lg bg-[#FFF2E4] text-[#D48A18] flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </span>
              <h3 className="text-sm font-black text-[#192541]">Уведомления</h3>
            </div>
            <button
              type="button"
              onClick={() => onSelectTab('lessons')}
              className="text-xs font-black text-[#FF782C] hover:underline cursor-pointer"
            >
              Все →
            </button>
          </div>

          <div className="divide-y divide-[#F5EBE0]">
            {recentNotifications.length === 0 ? (
              <div className="text-xs text-[#8A94A8] py-4 text-center">Событий пока нет</div>
            ) : (
              recentNotifications.map((n) => (
                <div key={n.id} className="py-2.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        n.tone === 'green'
                          ? 'bg-[#EAF7DF] text-[#5B8E23]'
                          : n.tone === 'purple'
                          ? 'bg-[#EDE6FF] text-[#6039B8]'
                          : 'bg-[#FFF1E4] text-[#F47B2B]'
                      }`}
                    >
                      {n.tone === 'green' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : n.tone === 'purple' ? (
                        <Inbox className="w-4 h-4" />
                      ) : (
                        <Calendar className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#192541] truncate">{n.title}</div>
                      <div className="text-[11px] text-[#6E7891] truncate">{n.subtitle}</div>
                    </div>
                  </div>
                  <span className="text-[11px] text-[#8A94A8] shrink-0">{n.time}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
