'use client';

import React, { useState, useEffect, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import LessonsScheduleHistory from '@/components/LessonsScheduleHistory';
import BalanceWidget from '@/components/BalanceWidget';
import { LessonSession, HomeworkItem } from '@/types';
import {
  Video,
  Clock,
  BookOpen,
  CheckCircle2,
  Copy,
  Check,
  Edit2,
  ArrowRight,
  UserCheck,
  AlertCircle,
  Paperclip,
  GraduationCap,
  RefreshCw,
  ChevronRight,
  Shield,
  Coins,
  Send,
  MessageCircle,
  ExternalLink,
  Bell,
  Home,
  Calendar,
  Trophy,
  Star,
  Sparkles,
  Settings,
} from 'lucide-react';
import { showSystemNotification, playNotificationChime } from '@/components/NotificationManager';
import {
  setCustomSlug,
  updateSlugInSupabase,
} from '@/lib/userSession';
import { getStudentDisplayName } from '@/lib/studentDisplayName';

interface PageProps {
  params: Promise<{ userId: string }>;
}

export default function UserPersonalCabinetPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const routeUserId = resolvedParams.userId;

  const [currentId, setCurrentId] = useState<string>(routeUserId);
  const [isEditingSlug, setIsEditingSlug] = useState(false);
  const [newSlugInput, setNewSlugInput] = useState(routeUserId);
  const [copiedLink, setCopiedLink] = useState(false);
  const [notifState, setNotifState] = useState<'granted' | 'default' | 'denied'>('default');
  const [activeSection, setActiveSection] = useState<'home' | 'lessons' | 'homework' | 'teachers' | 'balance' | 'settings'>('home');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifState(Notification.permission);
    }
  }, []);

  const handleToggleOrTestNotif = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Ваш браузер не поддерживает системные уведомления в шторку.');
      return;
    }
    if (Notification.permission !== 'granted') {
      const res = await Notification.requestPermission();
      setNotifState(res);
      if (res === 'granted') {
        playNotificationChime();
        await showSystemNotification({
          title: '🎉 Уведомления в шторку включены!',
          body: 'Отлично! Теперь все напоминания об уроках и сообщениях будут приходить прямо в шторку.',
          url: `/${currentId}`,
        });
      }
    } else {
      playNotificationChime();
      await showSystemNotification({
        title: '🔔 АйДаУмничка: Проверка шторки',
        body: 'Системные уведомления работают отлично! Напоминания об уроках придут сюда.',
        url: `/${currentId}`,
      });
    }
  };

  // Verification & Status states
  const [isChecking, setIsChecking] = useState(true);
  const [isNotFound, setIsNotFound] = useState(false);
  const [isAccessBlocked, setIsAccessBlocked] = useState(false);
  const [isSupabaseSynced, setIsSupabaseSynced] = useState(false);

  // Dashboard states
  const [studentName, setStudentName] = useState<string>('Ученик');
  const [balance, setBalance] = useState<number>(0);
  const [lessons, setLessons] = useState<LessonSession[]>([]);
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>([]);
  const [assignedTeachers, setAssignedTeachers] = useState<
    { teacherPublicId: string; teacherName: string }[]
  >([]);





  const fetchStudentData = async (uid: string) => {
    try {
      setIsChecking(true);

      // 1. Verify existence of cabinet in Supabase database (no-store to avoid stale balance)
      const res = await fetch(`/api/user/bind?publicId=${encodeURIComponent(uid)}`, {
        cache: 'no-store',
      });
      const data = await res.json();

      if (!data?.exists) {
        setIsNotFound(true);
        setIsChecking(false);
        return;
      }

      // 2. The cabinet exists: check session credentials & ownership
      const activeAuthUser =
        localStorage.getItem('aida_auth_user_id') ||
        document.cookie.match(/(?:^|; )aida_auth_user_id=([^;]*)/)?.[1] ||
        localStorage.getItem('aida_user_id') ||
        document.cookie.match(/(?:^|; )aida_user_id=([^;]*)/)?.[1];
      const activeRole =
        localStorage.getItem('aida_active_role') ||
        document.cookie.match(/(?:^|; )aida_active_role=([^;]*)/)?.[1];

      const decodedAuth = activeAuthUser ? decodeURIComponent(activeAuthUser).toLowerCase() : '';
      const bindingAuthId = data.binding?.auth_user_id ? String(data.binding.auth_user_id).toLowerCase() : '';
      const bindingPublicId = data.binding?.public_id ? String(data.binding.public_id).toLowerCase() : '';

      const isOwner =
        Boolean(activeRole) &&
        (decodedAuth === uid.toLowerCase() ||
          decodedAuth === bindingPublicId ||
          (bindingAuthId && decodedAuth === bindingAuthId) ||
          activeRole === 'admin' ||
          activeRole === 'teacher');

      if (!isOwner) {
        setIsAccessBlocked(true);
        setIsChecking(false);
        return;
      }

      // If this cabinet ID belongs to a teacher, route to teacher cabinet
      if (data.binding?.role === 'teacher') {
        router.replace(`/teacher?id=${encodeURIComponent(uid)}`);
        return;
      }

      setIsSupabaseSynced(true);
      if (data.binding?.full_name) {
        const cleanName = getStudentDisplayName(data.binding.full_name);
        setStudentName(cleanName);
        try {
          localStorage.setItem('aida_full_name', cleanName);
          if (activeRole !== 'admin' && activeRole !== 'teacher') {
            localStorage.setItem('aida_active_role', 'student');
            localStorage.setItem('aida_auth_user_id', uid);
            localStorage.setItem('aida_user_id', uid);
            document.cookie = `aida_active_role=student; path=/; max-age=2592000; SameSite=Lax`;
            document.cookie = `aida_auth_user_id=${encodeURIComponent(uid)}; path=/; max-age=2592000; SameSite=Lax`;
            document.cookie = `aida_user_id=${encodeURIComponent(uid)}; path=/; max-age=2592000; SameSite=Lax`;
          }
          window.dispatchEvent(new Event('aida-user-updated'));
        } catch (_) {}
      }
      if (data.binding?.balance_lessons !== undefined) {
        setBalance(data.binding.balance_lessons);
        try {
          localStorage.setItem('aida_student_balance', String(data.binding.balance_lessons));
          window.dispatchEvent(new Event('aida-user-updated'));
        } catch (_) {}
      }

      // 3. Fetch homework assigned to this student from Supabase
      try {
        const hwRes = await fetch(`/api/homework?studentPublicId=${encodeURIComponent(uid)}`);
        const hwData = await hwRes.json();
        if (hwData?.homework) {
          const mappedHw: HomeworkItem[] = hwData.homework.map((h: any) => ({
            id: h.id,
            title: h.title,
            taskDescription: h.task_description,
            taskFileUrl: h.task_file_url,
            fileName: h.file_name,
            teacherName: h.teacher_name || 'Преподаватель',
            studentId: h.student_public_id || uid,
            status: h.status || 'assigned',
            studentSolutionText: h.student_solution_text,
            studentSolutionFileUrl: h.student_solution_file_url,
            teacherFeedback: h.teacher_feedback,
            createdAt: h.created_at,
          }));
          setHomeworks(mappedHw);
        }
      } catch (err) {
        console.warn('Failed to load homework:', err);
      }

      // 4. Fetch scheduled lessons for this student from Supabase
      try {
        const lessRes = await fetch(`/api/lessons?studentPublicId=${encodeURIComponent(uid)}`);
        const lessData = await lessRes.json();
        if (lessData?.lessons) {
          const activeLessons = lessData.lessons.filter(
            (l: any) => l.status === 'pending' || l.status === 'active'
          );
          const mappedLessons: LessonSession[] = activeLessons.map((l: any) => ({
            id: l.id,
            roomToken: l.room_token,
            teacherId: l.teacher_id || '',
            teacherName: l.teacher_name || 'Преподаватель',
            studentId: l.student_public_id || uid,
            studentName: l.student_name || 'Ученик',
            topic: l.topic,
            status: l.status,
            durationMinutes: l.duration_minutes || 45,
            createdAt: l.created_at,
          }));
          setLessons(mappedLessons);
        }
      } catch (err) {
        console.warn('Failed to load lessons:', err);
      }

      // 5. Teachers assigned to this student (teacher_students bindings)
      try {
        const bindRes = await fetch(
          `/api/teacher/students?studentPublicId=${encodeURIComponent(uid)}`,
          { cache: 'no-store' }
        );
        const bindData = await bindRes.json();
        if (bindData?.teachers && Array.isArray(bindData.teachers)) {
          const mapped = bindData.teachers.map((t: any) => ({
            teacherPublicId: String(t.teacher_public_id || ''),
            teacherName: String(t.teacher_name || 'Преподаватель')
              .replace(/\s*\(.*?\)$/, '')
              .trim(),
          }));
          setAssignedTeachers(mapped.filter((t: { teacherName: string }) => t.teacherName));
        } else {
          setAssignedTeachers([]);
        }
      } catch (err) {
        console.warn('Failed to load assigned teachers:', err);
        setAssignedTeachers([]);
      }
    } catch (err) {
      console.warn('Cabinet verification check error:', err);
    } finally {
      setIsChecking(false);
    }
  };

  useEffect(() => {
    if (!routeUserId) return;
    setCurrentId(routeUserId);
    setNewSlugInput(routeUserId);
    fetchStudentData(routeUserId);
  }, [routeUserId]);

  const copyCabinetLink = () => {
    if (typeof window !== 'undefined') {
      const fullUrl = `${window.location.origin}/${currentId}`;
      navigator.clipboard.writeText(fullUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleSaveCustomSlug = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlugInput.trim()) return;

    const saved = setCustomSlug(newSlugInput.trim());
    if (saved) {
      await updateSlugInSupabase(currentId, saved);
      setCurrentId(saved);
      setIsEditingSlug(false);
      router.push(`/${saved}`);
    }
  };

  const cleanStudentDisplayName = studentName || 'Ученик';

  // Loading state
  if (isChecking) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-coralAccent animate-spin" />
          <p className="text-xs font-bold text-[#6B758E]">Загрузка личного кабинета...</p>
        </div>
      </div>
    );
  }

  // 404: Cabinet Does Not Exist
  if (isNotFound) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-[#F2DECE] shadow-lg text-center space-y-4 animate-in fade-in duration-300">
          <div className="w-16 h-16 rounded-3xl bg-[#FFF2E6] text-coralAccent flex items-center justify-center mx-auto border border-[#FCDDC7]">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-coralAccent uppercase tracking-widest bg-[#FFF2E6] px-2.5 py-0.5 rounded-full border border-[#FCDDC7]">
              Кабинет не найден
            </span>
            <h2 className="text-xl font-black text-[#161F38]">
              Кабинет /{routeUserId} не существует
            </h2>
            <p className="text-xs text-[#6B758E] leading-relaxed">
              Такой личный кабинет не зарегистрирован на платформе центра «АйДаУмничка». Персональный адрес присваивается автоматически после входа или регистрации.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 w-full bg-coralAccent hover:bg-coralAccent-hover text-white py-3 rounded-full text-xs font-black transition-[background-color,transform,box-shadow] duration-140 ease-out-emil active:scale-[0.97] shadow-xs cursor-pointer"
            >
              <span>Зарегистрироваться или войти</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/"
              className="text-xs font-bold text-[#8A95A8] hover:text-[#161F38] py-2 transition-colors"
            >
              Вернуться на главную страницу
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Protected / Unauthorized Access
  if (isAccessBlocked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-6 sm:p-8 border border-[#F2DECE] shadow-lg text-center space-y-4 animate-in fade-in duration-300">
          <div className="w-16 h-16 rounded-3xl bg-[#FFF2E6] text-coralAccent flex items-center justify-center mx-auto border border-[#FCDDC7]">
            <Shield className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <span className="text-[10px] font-black text-coralAccent uppercase tracking-widest bg-[#FFF2E6] px-2.5 py-0.5 rounded-full border border-[#FCDDC7]">
              Защищенный кабинет
            </span>
            <h2 className="text-xl font-black text-[#161F38]">
              Кабинет /{routeUserId} защищен
            </h2>
            <p className="text-xs text-[#6B758E] leading-relaxed">
              Этот личный кабинет привязан к зарегистрированному ученику в центре «АйДаУмничка». Для входа введите данные вашей учетной записи.
            </p>
          </div>
          <div className="pt-2">
            <Link
              href={`/login?redirect=/${encodeURIComponent(routeUserId)}`}
              className="inline-flex items-center justify-center gap-2 w-full bg-coralAccent hover:bg-coralAccent-hover text-white py-3 rounded-full text-xs font-black transition-[background-color,transform,box-shadow] duration-140 ease-out-emil active:scale-[0.97] shadow-xs cursor-pointer"
            >
              <span>Войти через форму входа</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const primaryTeacherName = (() => {
    if (assignedTeachers.length > 0) {
      return assignedTeachers[0].teacherName;
    }
    const fromLesson = lessons.find(
      (l) => l.teacherName && l.teacherName !== 'Преподаватель' && l.teacherName !== 'Преподаватель центра'
    )?.teacherName;
    if (fromLesson) {
      return fromLesson.replace(/\s*\(.*?\)$/, '').trim();
    }
    const fromHw = homeworks.find(
      (h) => h.teacherName && h.teacherName !== 'Преподаватель' && h.teacherName !== 'Преподаватель центра'
    )?.teacherName;
    if (fromHw) {
      return fromHw.replace(/\s*\(.*?\)$/, '').trim();
    }
    return 'Преподаватель';
  })();

  const completedHomeworkCount = homeworks.filter((h) => h.status !== 'assigned').length;
  const pendingHomeworkCount = homeworks.filter((h) => h.status === 'assigned').length;

  const teachersMap = new Map<string, { name: string; totalCount: number; pendingCount: number }>();
  const ensureTeacher = (rawName: string) => {
    const name = rawName.replace(/\s*\(.*?\)$/, '').trim();
    if (!name) return;
    if (!teachersMap.has(name)) {
      teachersMap.set(name, { name, totalCount: 0, pendingCount: 0 });
    }
  };
  assignedTeachers.forEach((t) => ensureTeacher(t.teacherName));
  homeworks.forEach((h) => {
    const tName = (h.teacherName || '').trim().replace(/\s*\(.*?\)$/, '').trim();
    if (!tName || tName === 'Преподаватель' || tName === 'Преподаватель центра') return;
    if (assignedTeachers.length > 0) {
      const allowed = assignedTeachers.some((at) => at.teacherName.toLowerCase() === tName.toLowerCase());
      if (!allowed) return;
    }
    const entry = teachersMap.get(tName) || { name: tName, totalCount: 0, pendingCount: 0 };
    entry.totalCount += 1;
    if (h.status === 'assigned') entry.pendingCount += 1;
    teachersMap.set(tName, entry);
  });
  const teacherEntries = Array.from(teachersMap.values());

  const homeworkCard = (
    <div className="bg-white rounded-[26px] p-4 sm:p-5 border border-[#F0DCCD] shadow-[0_10px_28px_rgba(22,31,56,0.04)] space-y-3.5">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#FFF2E6] border border-[#FCDDC7] flex items-center justify-center text-[#F47B2B] shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
          <h3 className="font-black text-base text-[#1E2538] leading-tight">Домашние задания</h3>
        </div>
        {pendingHomeworkCount > 0 ? (
          <span className="text-[11px] font-extrabold bg-[#EAF7CF] text-[#5C8519] px-2.5 py-0.5 rounded-full border border-[#D5ECA3] shrink-0">
            {pendingHomeworkCount} новое
          </span>
        ) : (
          <span className="text-[11px] font-extrabold bg-[#EAF7CF] text-[#5C8519] px-2.5 py-0.5 rounded-full border border-[#D5ECA3] shrink-0">
            Всё готово ✓
          </span>
        )}
      </div>

      <div className="space-y-2.5">
        {teacherEntries.length === 0 ? (
          <div className="p-4 rounded-2xl border border-dashed border-[#DCEBC8] bg-[#F7FBF1] text-center text-xs text-[#6B758E]">
            Пока нет закреплённых преподавателей. Педагог или администратор назначит куратора после зачисления.
          </div>
        ) : (
          teacherEntries.map((teacher) => (
            <div
              key={teacher.name}
              className="p-3.5 bg-[#EFF7E4] hover:bg-[#E7F3D7] rounded-2xl border border-[#DCEBC8] flex items-center justify-between gap-3 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white border border-[#D5ECA3] text-[#5C8519] flex items-center justify-center shrink-0 shadow-2xs">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-black text-[#1E2538] truncate">{teacher.name}</div>
                  <div className="text-[11px] text-[#5C6B52] truncate">
                    {teacher.pendingCount > 0
                      ? `${teacher.pendingCount} заданий к выполнению`
                      : teacher.totalCount > 0
                      ? `Выполнено заданий: ${teacher.totalCount}`
                      : 'Материалы появятся после урока'}
                  </div>
                </div>
              </div>
              <Link
                href={`/student/homework?studentId=${encodeURIComponent(currentId)}&teacherName=${encodeURIComponent(teacher.name)}`}
                className="shrink-0 px-3.5 py-2 rounded-full bg-white hover:bg-[#FFF8F1] border border-[#D5ECA3] text-xs font-extrabold text-[#1E2538] transition-all active:scale-95 shadow-2xs"
              >
                Открыть
              </Link>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-stretch pb-24 lg:pb-6">
      {/* Desktop Left Sidebar (Analogue to Teacher Cabinet) */}
      <aside className="hidden lg:flex lg:w-64 shrink-0 flex-col justify-between bg-white rounded-[30px] border border-[#F0DCCD] pt-6 px-4 pb-0 shadow-[0_12px_36px_rgba(22,31,56,0.04)] sticky top-20 min-h-[calc(100vh-7rem)] overflow-hidden">
        <div className="space-y-6">
          <div className="flex flex-col items-center text-center gap-2">
            <img
              src="/images/logo-official.jpg"
              alt="АйДаУмничка"
              className="w-16 h-16 rounded-full border-2 border-[#F2DECE] object-cover shadow-xs"
            />
            <div className="font-black text-lg text-[#1E2538] tracking-tight leading-tight">
              АйДаУмничка
            </div>
          </div>

          <nav className="space-y-1.5">
            {[
              { id: 'home' as const, label: 'Главная', icon: Home, badge: 0 },
              { id: 'lessons' as const, label: 'Уроки и история', icon: Calendar, badge: 0 },
              { id: 'homework' as const, label: 'Домашние задания', icon: BookOpen, badge: pendingHomeworkCount },
              { id: 'teachers' as const, label: 'Педагоги', icon: UserCheck, badge: 0 },
              { id: 'balance' as const, label: 'Абонемент', icon: Coins, badge: 0 },
              { id: 'settings' as const, label: 'Настройки', icon: Settings, badge: 0 },
            ].map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-[13px] font-bold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F47B2B] text-white shadow-[0_6px_16px_rgba(244,123,43,0.28)]'
                      : 'text-[#4B5568] hover:bg-[#FFF6EE] hover:text-[#1E2538]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && (
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center ${
                        active ? 'bg-white/25 text-white' : 'bg-[#F47B2B] text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Warm Pastel Books & Apple Illustration */}
        <div className="-mx-4 mt-4 pt-2 flex justify-center relative select-none pointer-events-none">
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#FFF4E8] to-transparent" />
          <svg viewBox="0 0 220 120" className="relative z-10 w-[200px] h-[110px]" fill="none" aria-hidden="true">
            <path d="M52 104C38 92 34 74 44 64C56 70 60 88 52 104Z" fill="#DCE8C5" />
            <path d="M168 104C182 92 186 74 176 64C164 70 160 88 168 104Z" fill="#DCE8C5" />
            <rect x="44" y="88" width="128" height="20" rx="6" fill="#F47B2B" />
            <rect x="54" y="92" width="110" height="12" rx="3" fill="#FFF7EE" />
            <rect x="44" y="88" width="18" height="20" rx="5" fill="#DF651A" />
            <rect x="56" y="68" width="106" height="19" rx="6" fill="#F6B985" />
            <rect x="66" y="72" width="88" height="11" rx="3" fill="#FFFBF5" />
            <rect x="56" y="68" width="16" height="19" rx="5" fill="#E89D61" />
            <circle cx="110" cy="48" r="17" fill="#F46A2B" />
            <ellipse cx="104" cy="43" rx="4" ry="7" fill="#FA9A68" opacity="0.55" />
            <path d="M110 31C110 25 113 20 118 19" stroke="#7A5638" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M111 29C118 22 126 24 127 30C120 33 114 32 111 29Z" fill="#89A963" />
          </svg>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 w-full space-y-4 sm:space-y-5">
        {/* Top Profile Header Card */}
        <div className="bg-white rounded-[26px] p-4 sm:p-5 border border-[#F0DCCD] shadow-[0_10px_28px_rgba(22,31,56,0.04)] flex items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#F47B2B] text-white flex items-center justify-center font-black text-xl sm:text-2xl shrink-0 shadow-sm shadow-orange-500/20">
              {cleanStudentDisplayName[0] || 'У'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base sm:text-xl font-black text-[#1E2538] tracking-tight truncate">
                  {cleanStudentDisplayName}
                </h1>
                <span className="text-[11px] bg-[#EAF7CF] text-[#5C8519] border border-[#D5ECA3] font-extrabold px-2.5 py-0.5 rounded-full shrink-0">
                  Ученик центра
                </span>
              </div>
              <div className="text-xs font-semibold text-[#6B758E] mt-0.5">
                ID: <span className="font-bold text-[#1E2538]">{currentId}</span> • Филиал: Тольятти
              </div>
            </div>
          </div>

          <svg viewBox="0 0 48 48" className="w-9 h-9 shrink-0 select-none pointer-events-none hidden sm:block" fill="none" aria-hidden="true">
            <path d="M18 8L20 13L25 14L21 17.5L22 23L18 20L14 23L15 17.5L11 14L16 13L18 8Z" fill="#FFD166" />
            <path d="M35 16L36.5 20L40.5 21L37.5 23.8L38.2 28L35 25.8L31.8 28L32.5 23.8L29.5 21L33.5 20L35 16Z" fill="#F4B942" />
            <circle cx="24" cy="34" r="2.5" fill="#FFE08A" />
          </svg>
        </div>

        {/* 3 Clean Stat Cards (matching Teacher Stat Cards, responsive on mobile) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => setActiveSection('balance')}
            className="bg-white hover:border-[#F47B2B]/50 border border-[#F0DCCD] rounded-[20px] sm:rounded-[26px] p-2.5 sm:p-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-1.5 sm:gap-2 shadow-2xs transition-all cursor-pointer active:scale-[0.98]"
          >
            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#FFF2E6] text-[#F4A62B] flex items-center justify-center shrink-0">
                <Star className="w-4 h-4 sm:w-6 sm:h-6 fill-[#F4A62B]" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-black text-[#1E2538] leading-none">{balance}</p>
                <span className="text-[10px] sm:text-xs font-bold text-[#6B758E] inline-flex items-center justify-center sm:justify-start gap-0.5 mt-1 leading-tight">
                  <span>Уроков доступно</span>
                  <ChevronRight className="w-3.5 h-3.5 hidden sm:inline" />
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('homework')}
            className="bg-white hover:border-[#F47B2B]/50 border border-[#F0DCCD] rounded-[20px] sm:rounded-[26px] p-2.5 sm:p-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-1.5 sm:gap-2 shadow-2xs transition-all cursor-pointer active:scale-[0.98]"
          >
            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#FFF2E6] text-[#F47B2B] flex items-center justify-center shrink-0">
                <Trophy className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-black text-[#1E2538] leading-none">{completedHomeworkCount}</p>
                <span className="text-[10px] sm:text-xs font-bold text-[#6B758E] inline-flex items-center justify-center sm:justify-start gap-0.5 mt-1 leading-tight">
                  <span>ДЗ выполнено</span>
                  <ChevronRight className="w-3.5 h-3.5 hidden sm:inline" />
                </span>
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('lessons')}
            className="bg-white hover:border-[#F47B2B]/50 border border-[#F0DCCD] rounded-[20px] sm:rounded-[26px] p-2.5 sm:p-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-1.5 sm:gap-2 shadow-2xs transition-all cursor-pointer active:scale-[0.98]"
          >
            <div className="flex flex-col sm:flex-row items-center gap-1.5 sm:gap-3 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-[#EAF7CF] text-[#5C8519] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-black text-[#1E2538] leading-none">{lessons.length}</p>
                <span className="text-[10px] sm:text-xs font-bold text-[#6B758E] inline-flex items-center justify-center sm:justify-start gap-0.5 mt-1 leading-tight">
                  <span>Всего уроков</span>
                  <ChevronRight className="w-3.5 h-3.5 hidden sm:inline" />
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Section: HOME (Lessons + Homework + Motivation + Balance) */}
        {activeSection === 'home' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
            <div className="lg:col-span-7 space-y-4">
              <LessonsScheduleHistory
                role="student"
                studentPublicId={currentId}
                studentName={cleanStudentDisplayName}
                teacherName={primaryTeacherName}
                studentBalance={balance}
                onStartLesson={(token, topic) => {
                  if (balance <= 0) return;
                  router.push(`/room/${token}?role=student&topic=${encodeURIComponent(topic)}`);
                }}
              />
            </div>

            <div className="lg:col-span-5 space-y-4">
              {homeworkCard}

              <div className="bg-[#FFF4E9] border border-[#F7DFC9] rounded-[26px] p-4 sm:p-5 flex items-center gap-4 overflow-hidden relative">
                <svg viewBox="0 0 90 90" className="w-16 h-16 sm:w-20 sm:h-20 shrink-0" fill="none" aria-hidden="true">
                  <circle cx="45" cy="48" r="36" fill="#FBE4CE" />
                  <rect x="26" y="54" width="38" height="28" rx="14" fill="#F47B2B" />
                  <circle cx="45" cy="36" r="16" fill="#FAD2B4" />
                  <path d="M29 33C30 22 40 17 51 20C58 22 61 28 60 34C54 29 45 28 29 33Z" fill="#6D4C3D" />
                  <circle cx="40" cy="37" r="1.8" fill="#2D241E" />
                  <circle cx="50" cy="37" r="1.8" fill="#2D241E" />
                  <path d="M40 43C43 46 47 46 50 43" stroke="#C85D3B" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="67" cy="54" r="6" fill="#FAD2B4" />
                  <rect x="65" y="42" width="4.5" height="10" rx="2.2" fill="#FAD2B4" />
                </svg>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-base font-black text-[#1E2538]">Ты молодец!</h4>
                    <Star className="w-4 h-4 text-[#F4A62B] fill-[#F4A62B] shrink-0" />
                  </div>
                  <p className="text-xs text-[#7D736A] mt-0.5 leading-snug">
                    Продолжай учиться и развиваться каждый день!
                  </p>
                </div>
              </div>

              <BalanceWidget
                balance={balance}
                studentName={cleanStudentDisplayName}
                studentPublicId={currentId}
              />
            </div>
          </div>
        )}

        {/* Section: LESSONS */}
        {activeSection === 'lessons' && (
          <LessonsScheduleHistory
            role="student"
            studentPublicId={currentId}
            studentName={cleanStudentDisplayName}
            teacherName={primaryTeacherName}
            studentBalance={balance}
            onStartLesson={(token, topic) => {
              if (balance <= 0) return;
              router.push(`/room/${token}?role=student&topic=${encodeURIComponent(topic)}`);
            }}
          />
        )}

        {/* Section: HOMEWORK */}
        {activeSection === 'homework' && homeworkCard}

        {/* Section: TEACHERS */}
        {activeSection === 'teachers' && (
          <div className="bg-white rounded-[26px] p-5 border border-[#F0DCCD] shadow-[0_10px_28px_rgba(22,31,56,0.04)] space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-black text-[#1E2538]">Мои преподаватели</h2>
              <span className="text-xs font-bold text-[#6B758E]">{teacherEntries.length}</span>
            </div>
            {teacherEntries.length === 0 ? (
              <div className="p-6 rounded-2xl border border-dashed border-[#E6D5C3] text-center text-xs text-[#6B758E]">
                Преподаватели ещё не назначены.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {teacherEntries.map((t) => (
                  <div
                    key={t.name}
                    className="p-4 rounded-2xl bg-[#FFF8F1] border border-[#F2E0CF] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-[#F47B2B] text-white font-black text-base flex items-center justify-center shrink-0">
                        {t.name[0] || 'П'}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-black text-[#1E2538] truncate">{t.name}</div>
                        <div className="text-xs text-[#6B758E]">Педагог центра «АйДаУмничка»</div>
                      </div>
                    </div>
                    <Link
                      href="/messenger"
                      className="px-3.5 py-2 rounded-full bg-white hover:bg-[#FFF2E6] border border-[#F0DCCD] text-xs font-black text-[#1E2538] shrink-0"
                    >
                      Написать
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Section: BALANCE */}
        {activeSection === 'balance' && (
          <BalanceWidget
            balance={balance}
            studentName={cleanStudentDisplayName}
            studentPublicId={currentId}
          />
        )}

        {/* Section: SETTINGS */}
        {activeSection === 'settings' && (
          <div className="bg-white rounded-[26px] p-5 border border-[#F0DCCD] shadow-[0_10px_28px_rgba(22,31,56,0.04)] space-y-4">
            <h2 className="text-base sm:text-lg font-black text-[#1E2538]">Настройки кабинета</h2>
            <div className="p-4 rounded-2xl bg-[#FFF8F1] border border-[#F2E0CF] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-black text-[#1E2538]">Персональный ID кабинета</div>
                <div className="text-xs text-[#6B758E] font-mono mt-0.5">{currentId}</div>
              </div>
              <button
                type="button"
                onClick={handleToggleOrTestNotif}
                className="px-4 py-2 rounded-full bg-[#F47B2B] hover:bg-[#E26A1B] text-white text-xs font-black cursor-pointer self-start sm:self-auto"
              >
                {notifState === 'granted' ? 'Уведомления включены ✓' : 'Включить уведомления'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Навигация ученика"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#F2E0CF] px-3 pt-2 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(22,31,56,0.06)]"
      >
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setActiveSection('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex flex-col items-center justify-center py-2 rounded-2xl text-[11px] font-bold transition-colors cursor-pointer ${
              activeSection === 'home' ? 'text-[#F47B2B] bg-[#FFF4E9]' : 'text-[#6B758E]'
            }`}
          >
            <Home className="w-5 h-5 mb-0.5" />
            <span>Главная</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveSection('lessons');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex flex-col items-center justify-center py-2 rounded-2xl text-[11px] font-bold transition-colors cursor-pointer ${
              activeSection === 'lessons' ? 'text-[#F47B2B] bg-[#FFF4E9]' : 'text-[#6B758E]'
            }`}
          >
            <Calendar className="w-5 h-5 mb-0.5" />
            <span>Уроки</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveSection('homework');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`relative flex flex-col items-center justify-center py-2 rounded-2xl text-[11px] font-bold transition-colors cursor-pointer ${
              activeSection === 'homework' ? 'text-[#F47B2B] bg-[#FFF4E9]' : 'text-[#6B758E]'
            }`}
          >
            <BookOpen className="w-5 h-5 mb-0.5" />
            <span>Домашка</span>
            {pendingHomeworkCount > 0 && (
              <span className="absolute top-1.5 right-4 w-2 h-2 rounded-full bg-[#F47B2B]" />
            )}
          </button>

          <Link
            href="/messenger"
            className="flex flex-col items-center justify-center py-2 rounded-2xl text-[11px] font-bold text-[#6B758E] hover:text-[#F47B2B] transition-colors"
          >
            <MessageCircle className="w-5 h-5 mb-0.5" />
            <span>Чат</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
