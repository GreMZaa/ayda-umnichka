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
  Sparkles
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
  const [activeMobileTab, setActiveMobileTab] = useState<'home' | 'lessons' | 'homework'>('home');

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

  return (
    <div className="space-y-4 sm:space-y-5 pb-20 lg:pb-4">
      {/* 1. Student Profile Header Card (Warm Pastel Style) */}
      <div className="bg-white rounded-[28px] p-4 sm:p-5 border border-[#F2E0CF] shadow-[0_12px_32px_rgba(22,31,56,0.04)] relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-[#F47B2B] to-[#FFA15C] text-white flex items-center justify-center font-black text-2xl shadow-sm shadow-orange-500/20">
                {cleanStudentDisplayName[0] || 'У'}
              </div>
              <span
                className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#689F38] border-2 border-white"
                title="В сети"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-lg sm:text-xl font-black text-[#1E2538] tracking-tight truncate">
                  {cleanStudentDisplayName}
                </h1>
                <span className="text-[11px] bg-[#EAF7CF] text-[#5C8519] border border-[#D5ECA3] font-extrabold px-2.5 py-0.5 rounded-full shrink-0">
                  Ученик центра
                </span>
              </div>
              <p className="text-xs text-[#7D736A] mt-1 leading-snug">
                ID: <span className="font-bold text-[#1E2538]">{currentId}</span> • Филиал: Тольятти
              </p>
            </div>
          </div>

          {/* Right Quick Actions (Bell + Messenger) */}
          <div className="flex items-center gap-2.5 self-end sm:self-center shrink-0">
            <button
              type="button"
              onClick={handleToggleOrTestNotif}
              title={notifState === 'granted' ? 'Проверить уведомления' : 'Включить уведомления'}
              className="relative w-10 h-10 rounded-full bg-[#FBF3EC] hover:bg-[#F4E4D6] border border-[#EFE0D2] text-[#1E2538] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4 text-[#F47B2B]" />
              {notifState !== 'granted' && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#F47B2B]" />
              )}
            </button>
            <Link
              href="/messenger"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FBF3EC] hover:bg-[#F4E4D6] border border-[#EFE0D2] text-xs font-extrabold text-[#1E2538] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#F47B2B]" />
              <span>Чат</span>
            </Link>
          </div>
        </div>

        {/* 2. Soft-Peach Achievements & Progress Strip ("Мои достижения") */}
        <div className="mt-4 bg-[#FFF4E9] border border-[#F7DFC9] rounded-[22px] p-3.5 sm:p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-xl bg-white/80 border border-[#F3D8BE] flex items-center justify-center text-[#5D534A]">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span className="text-sm font-black text-[#1E2538]">Мои достижения</span>
            </div>
            <span className="text-[11px] font-bold text-[#9A816B]">Прогресс обучения</span>
          </div>

          <div className="grid grid-cols-3 divide-x divide-[#F2D9C2] text-center">
            <div className="px-2 flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-[#FFFDF9] border border-[#F5E1CD] flex items-center justify-center mb-1 shadow-2xs">
                <Star className="w-4 h-4 text-[#F4A62B] fill-[#F4A62B]" />
              </div>
              <div className="text-lg sm:text-xl font-black text-[#1E2538] leading-none">{balance}</div>
              <div className="text-[11px] font-semibold text-[#7D736A] mt-1">уроков доступно</div>
            </div>

            <div className="px-2 flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-[#FFFDF9] border border-[#F5E1CD] flex items-center justify-center mb-1 shadow-2xs">
                <Trophy className="w-4 h-4 text-[#F47B2B]" />
              </div>
              <div className="text-lg sm:text-xl font-black text-[#1E2538] leading-none">
                {completedHomeworkCount}
              </div>
              <div className="text-[11px] font-semibold text-[#7D736A] mt-1">ДЗ выполнено</div>
            </div>

            <div className="px-2 flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-[#FFFDF9] border border-[#F5E1CD] flex items-center justify-center mb-1 shadow-2xs">
                <Sparkles className="w-4 h-4 text-[#689F38]" />
              </div>
              <div className="text-lg sm:text-xl font-black text-[#1E2538] leading-none">
                {lessons.length}
              </div>
              <div className="text-[11px] font-semibold text-[#7D736A] mt-1">всего уроков</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main Student Dashboard: Left (Lessons) | Right (Balance Card + Homeworks) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Lessons Schedule & History */}
        <div
          className={`lg:col-span-7 space-y-4 ${
            activeMobileTab === 'homework' ? 'hidden lg:block' : 'block'
          }`}
        >
          <LessonsScheduleHistory
            role="student"
            studentPublicId={currentId}
            studentName={cleanStudentDisplayName}
            teacherName={primaryTeacherName}
            studentBalance={balance}
            onStartLesson={(token, topic) => {
              if (balance <= 0) {
                return;
              }
              router.push(`/room/${token}?role=student&topic=${encodeURIComponent(topic)}`);
            }}
          />
        </div>

        {/* Right Column: Balance Widget & Homeworks */}
        <div className="lg:col-span-5 space-y-4">
          <div className={activeMobileTab !== 'home' ? 'hidden lg:block' : 'block'}>
            <BalanceWidget
              balance={balance}
              studentName={cleanStudentDisplayName}
              studentPublicId={currentId}
            />
          </div>

          {/* Homeworks Card */}
          {(() => {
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
              let tName = (h.teacherName || '').trim().replace(/\s*\(.*?\)$/, '').trim();
              if (!tName || tName === 'Преподаватель' || tName === 'Преподаватель центра') {
                return;
              }
              if (assignedTeachers.length > 0) {
                const allowed = assignedTeachers.some(
                  (at) => at.teacherName.toLowerCase() === tName.toLowerCase()
                );
                if (!allowed) return;
              }
              const entry = teachersMap.get(tName) || { name: tName, totalCount: 0, pendingCount: 0 };
              entry.totalCount += 1;
              if (h.status === 'assigned') {
                entry.pendingCount += 1;
              }
              teachersMap.set(tName, entry);
            });

            const teacherEntries = Array.from(teachersMap.values());

            return (
              <div
                className={`bg-white rounded-[26px] p-4 sm:p-5 border border-[#F2E0CF] shadow-[0_10px_28px_rgba(22,31,56,0.04)] space-y-3.5 ${
                  activeMobileTab === 'lessons' ? 'hidden lg:block' : 'block'
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-[#FFF2E6] border border-[#FCDDC7] flex items-center justify-center text-[#F47B2B] shrink-0">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <h3 className="font-black text-base text-[#1E2538] leading-tight">
                      Домашние задания
                    </h3>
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

                {/* List of assigned teachers */}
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
                            <div className="text-sm font-black text-[#1E2538] truncate">
                              {teacher.name}
                            </div>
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
          })()}

          {/* Motivational Footer Card ("Ты молодец!") */}
          <div className="bg-[#FFF4E9] border border-[#F7DFC9] rounded-[26px] p-4 sm:p-5 flex items-center gap-4 overflow-hidden relative">
            <svg
              viewBox="0 0 90 90"
              className="w-16 h-16 sm:w-20 sm:h-20 shrink-0"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="45" cy="48" r="36" fill="#FBE4CE" />
              {/* Backpack straps */}
              <rect x="26" y="54" width="38" height="28" rx="14" fill="#F47B2B" />
              {/* Head */}
              <circle cx="45" cy="36" r="16" fill="#FAD2B4" />
              {/* Hair */}
              <path d="M29 33C30 22 40 17 51 20C58 22 61 28 60 34C54 29 45 28 29 33Z" fill="#6D4C3D" />
              {/* Eyes & Smile */}
              <circle cx="40" cy="37" r="1.8" fill="#2D241E" />
              <circle cx="50" cy="37" r="1.8" fill="#2D241E" />
              <path d="M40 43C43 46 47 46 50 43" stroke="#C85D3B" strokeWidth="2" strokeLinecap="round" />
              {/* Thumbs up hand */}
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
        </div>
      </div>

      {/* 4. Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Навигация ученика"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#F2E0CF] px-2 py-1.5 shadow-[0_-8px_24px_rgba(22,31,56,0.06)]"
      >
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => setActiveMobileTab('home')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold transition-colors cursor-pointer ${
              activeMobileTab === 'home' ? 'text-[#F47B2B] bg-[#FFF4E9]' : 'text-[#7D736A]'
            }`}
          >
            <Home className="w-4 h-4 mb-0.5" />
            <span>Главная</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMobileTab('lessons')}
            className={`flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold transition-colors cursor-pointer ${
              activeMobileTab === 'lessons' ? 'text-[#F47B2B] bg-[#FFF4E9]' : 'text-[#7D736A]'
            }`}
          >
            <Calendar className="w-4 h-4 mb-0.5" />
            <span>Уроки</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMobileTab('homework')}
            className={`relative flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold transition-colors cursor-pointer ${
              activeMobileTab === 'homework' ? 'text-[#F47B2B] bg-[#FFF4E9]' : 'text-[#7D736A]'
            }`}
          >
            <BookOpen className="w-4 h-4 mb-0.5" />
            <span>Домашка</span>
            {pendingHomeworkCount > 0 && (
              <span className="absolute top-1 right-4 w-2 h-2 rounded-full bg-[#F47B2B]" />
            )}
          </button>

          <Link
            href="/messenger"
            className="flex flex-col items-center justify-center py-1.5 rounded-2xl text-[10px] font-bold text-[#7D736A] hover:text-[#F47B2B] transition-colors"
          >
            <MessageCircle className="w-4 h-4 mb-0.5" />
            <span>Чат</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
