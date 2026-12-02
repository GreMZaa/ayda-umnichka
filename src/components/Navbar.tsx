'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LogIn,
  GraduationCap,
  UserCheck,
  Shield,
  MessageCircle,
  Coins,
  ChevronDown,
  LogOut,
  ExternalLink,
  LayoutDashboard,
  Bell,
  LifeBuoy,
  Home,
  BookOpen,
  Star,
  HelpCircle,
  User,
  Calendar,
  Settings,
} from 'lucide-react';
import { showSystemNotification, playNotificationChime } from '@/components/NotificationManager';
import { openSupportTicketModal } from '@/components/SupportTicketModal';
import { getLkUrl } from '@/lib/lkUrl';
import { getLkOrigin, getMainSiteOrigin } from '@/lib/publicOrigins';

const MAIN_SITE_ORIGIN = getMainSiteOrigin();
const LK_LOGIN_URL = `${getLkOrigin()}/login`;
import { supabase } from '@/lib/supabase';

import { getStudentDisplayName } from '@/lib/studentDisplayName';

const cleanDisplayName = (name: string, asStudent = false): string => {
  if (!name) return '';
  if (asStudent) return getStudentDisplayName(name);
  return name.replace(/\s*\(.*?\)$/, '').trim();
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname() || '';
  const isHome = pathname === '/' || pathname === '';
  const isLogin = pathname.startsWith('/login');
  const isTeacher = pathname.startsWith('/teacher');
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  const isRoom = pathname.startsWith('/room');
  const isInsideLk = !isHome && !isLogin;
  const isStudent = isInsideLk && !isTeacher && !isAdmin && !isRoom;

  const [balance, setBalance] = useState<number>(0);
  const [userName, setUserName] = useState<string>('');
  const [userRole, setUserRole] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [lkUrl, setLkUrl] = useState<string>('/login');
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number>(0);
  const [logoClicks, setLogoClicks] = useState(0);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setProfileOpen(false);
      }
    };
    if (profileOpen) {
      document.addEventListener('pointerdown', handlePointerDown);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileOpen]);

  useEffect(() => {
    const updateFromStorage = () => {
      const savedBalance = localStorage.getItem('aida_student_balance');
      if (savedBalance) setBalance(parseInt(savedBalance, 10));
      const savedName = localStorage.getItem('aida_full_name');
      if (savedName) setUserName(savedName);

      const savedRole =
        localStorage.getItem('aida_active_role') ||
        document.cookie.match(/(?:^|; )aida_active_role=([^;]*)/)?.[1] ||
        '';
      if (savedRole) setUserRole(savedRole);

      const savedUid =
        localStorage.getItem('aida_auth_user_id') ||
        localStorage.getItem('aida_user_id') ||
        document.cookie.match(/(?:^|; )aida_auth_user_id=([^;]*)/)?.[1] ||
        '';
      if (savedUid) setUserId(savedUid);
    };

    updateFromStorage();
    window.addEventListener('storage', updateFromStorage);
    window.addEventListener('aida-user-updated', updateFromStorage);
    setLkUrl(getLkUrl('/login'));

    return () => {
      window.removeEventListener('storage', updateFromStorage);
      window.removeEventListener('aida-user-updated', updateFromStorage);
    };
  }, []);

  // User details sync from Supabase
  useEffect(() => {
    const pathPart = pathname.match(/^\/([^/?#]+)/)?.[1];
    const isSpecialPath = ['admin', 'teacher', 'student', 'login', 'messenger', 'room', 'api'].includes(pathPart || '');
    const activePublicId = isAdmin
      ? 'admin_head'
      : (!isSpecialPath && pathPart)
      ? pathPart
      : userId ||
        (typeof window !== 'undefined'
          ? localStorage.getItem('aida_auth_user_id') ||
            localStorage.getItem('aida_user_id') ||
            document.cookie.match(/(?:^|; )aida_auth_user_id=([^;]*)/)?.[1]
          : null);

    if (!activePublicId) return;

    const fetchProfileFromSupabase = async () => {
      try {
        const { data } = await supabase
          .from('user_bindings')
          .select('balance_lessons, full_name, role')
          .ilike('public_id', activePublicId)
          .maybeSingle();

        if (data) {
          if (typeof data.balance_lessons === 'number') {
            setBalance(data.balance_lessons);
            try {
              localStorage.setItem('aida_student_balance', String(data.balance_lessons));
            } catch (_) {}
          }
          if (data.full_name) {
            setUserName(data.full_name);
            try {
              localStorage.setItem(
                'aida_full_name',
                cleanDisplayName(data.full_name, data.role === 'student')
              );
            } catch (_) {}
          }
          if (data.role) {
            setUserRole(data.role);
          }
        }
      } catch (err) {
        console.warn('Navbar Supabase fetch error:', err);
      }
    };

    fetchProfileFromSupabase();
  }, [pathname, userId, isAdmin]);

  // Periodic and event-driven fetch of unread messages count for modern navbar pill
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;

    const fetchUnread = async () => {
      try {
        const activeId =
          userId ||
          localStorage.getItem('aida_auth_user_id') ||
          localStorage.getItem('aida_user_id') ||
          document.cookie.match(/(?:^|; )aida_auth_user_id=([^;]*)/)?.[1];
        if (!activeId) return;

        const res = await fetch(`/api/messenger?userId=${encodeURIComponent(activeId)}`);
        const data = await res.json();
        if (data?.success && typeof data.totalUnreadCount === 'number') {
          setUnreadMessagesCount(data.totalUnreadCount);
        }
      } catch (_) {}
    };

    fetchUnread();
    timer = setInterval(fetchUnread, 120000); // 2 minutes (backed by instant Realtime events)

    const onUserUpdate = () => fetchUnread();
    window.addEventListener('aida-user-updated', onUserUpdate);
    window.addEventListener('focus', onUserUpdate);

    return () => {
      if (timer) clearInterval(timer);
      window.removeEventListener('aida-user-updated', onUserUpdate);
      window.removeEventListener('focus', onUserUpdate);
    };
  }, [pathname, userId]);

  if (isRoom || isLogin || isAdmin) return null;

  const handleLogoClick = (e: React.MouseEvent) => {
    const nextCount = logoClicks + 1;
    if (nextCount >= 3) {
      e.preventDefault();
      setLogoClicks(0);
      router.push('/admin');
    } else {
      setLogoClicks(nextCount);
      setTimeout(() => setLogoClicks(0), 1200);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/session', { method: 'DELETE' });
    } catch (_) {}
    try {
      await supabase.auth.signOut();
    } catch (_) {}
    localStorage.removeItem('aida_active_role');
    localStorage.removeItem('aida_auth_user_id');
    localStorage.removeItem('aida_user_id');
    localStorage.removeItem('aida_full_name');
    localStorage.removeItem('aida_student_balance');
    document.cookie = 'aida_active_role=; path=/; max-age=0';
    document.cookie = 'aida_auth_user_id=; path=/; max-age=0';
    document.cookie = 'aida_user_id=; path=/; max-age=0';
    window.location.href = '/login?logout=1';
  };

  const navigateToSlide = (index: number) => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('aida-navigate-slide', { detail: index }));
    }
  };

  let currentUrlId = '';
  if (typeof window !== 'undefined') {
    const sp = new URLSearchParams(window.location.search);
    currentUrlId = sp.get('id') || sp.get('userId') || '';
    if (!currentUrlId && pathname && pathname !== '/' && !pathname.startsWith('/login') && !pathname.startsWith('/admin') && !pathname.startsWith('/teacher') && !pathname.startsWith('/messenger') && !pathname.startsWith('/room')) {
      const pathMatch = pathname.match(/^\/([^/?#]+)/);
      if (pathMatch) currentUrlId = pathMatch[1];
    }
  }

  const effectiveUserId = isAdmin
    ? 'admin_head'
    : currentUrlId ||
      userId ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('aida_auth_user_id') ||
          localStorage.getItem('aida_user_id') ||
          document.cookie.match(/(?:^|; )aida_auth_user_id=([^;]*)/)?.[1]
        : '') ||
      '';

  const effectiveRole = pathname.startsWith('/teacher')
    ? 'teacher'
    : pathname.startsWith('/admin')
    ? 'admin'
    : userRole ||
      (typeof window !== 'undefined'
        ? localStorage.getItem('aida_active_role') ||
          document.cookie.match(/(?:^|; )aida_active_role=([^;]*)/)?.[1]
        : '') ||
      'student';

  const isActuallyTeacher = effectiveRole === 'teacher';
  const isActuallyAdmin = effectiveRole === 'admin';

  const displayName = isAdmin
    ? 'Руководитель центра'
    : cleanDisplayName(userName, !isActuallyTeacher && !isActuallyAdmin) ||
      (isActuallyTeacher ? 'Преподаватель' : isActuallyAdmin ? 'Администратор' : 'Ученик');
  const roleLabel = isActuallyAdmin
    ? 'Администратор'
    : isActuallyTeacher
    ? 'Педагог центра'
    : 'Ученик';
  const initialLetter = isActuallyAdmin
    ? 'Р'
    : displayName
    ? displayName[0].toUpperCase()
    : (isActuallyTeacher ? 'П' : 'У');
  const myCabinetUrl = isActuallyTeacher
    ? (effectiveUserId ? `/teacher?id=${effectiveUserId}` : '/teacher')
    : isActuallyAdmin
    ? '/admin'
    : (effectiveUserId ? `/${effectiveUserId}` : '/login');

  const myMessengerUrl = effectiveUserId
    ? `/messenger?id=${effectiveUserId}&role=${effectiveRole}`
    : `/messenger`;

  return (
    <header
      className={`sticky top-0 z-50 shrink-0 ${
        isHome
          ? 'bg-[#FFF6EC]/95 backdrop-blur-md'
          : isInsideLk
          ? 'bg-[#FFF7EE]/85 backdrop-blur-md pt-3 pb-1.5'
          : 'bg-[#FFF7EE] border-b border-[#F4E4D3] shadow-2xs'
      }`}
    >
      <div className={`${isHome ? 'max-w-[1100px]' : 'max-w-7xl'} mx-auto px-3 sm:px-6`}>
        <div
          className={
            isInsideLk
              ? 'bg-white border border-[#F2E2D0] rounded-full shadow-[0_8px_28px_rgba(25,37,65,0.05)] px-3 sm:px-5 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4'
              : 'flex items-center justify-between h-16 sm:h-20'
          }
        >
          {/* Brand Logo with Official Center Logo */}
          <div className="flex items-center gap-3 min-w-0">
            <Link href={isInsideLk ? myCabinetUrl : '/'} onClick={handleLogoClick} className="flex items-center gap-2.5 sm:gap-3 group cursor-pointer shrink-0" title="Нажмите 3 раза для перехода в админку">
              <div className={`${isHome ? 'w-11 h-11 sm:w-14 sm:h-14' : 'w-9 h-9 sm:w-10 sm:h-10'} rounded-full overflow-hidden relative shadow-xs border-2 border-white bg-white group-hover:scale-105 transition-transform shrink-0`}>
                <Image
                  src="/images/logo-official.jpg"
                  alt="Логотип АйДаУмничка"
                  fill
                  sizes="56px"
                  className="object-contain"
                  priority
                />
              </div>
              <div>
                <span className={`font-black tracking-tight text-[#192541] ${isHome ? 'text-lg sm:text-2xl' : 'text-base sm:text-lg'}`}>
                  АйДаУмничка
                </span>
              </div>
            </Link>

            {isInsideLk && !isRoom && (
              <>
                <div className="hidden md:block w-px h-6 bg-[#EFE2D3] mx-1 shrink-0" />
                <nav className="hidden md:flex items-center gap-1">
                  <Link
                    href={myCabinetUrl}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-colors ${
                      pathname !== '/messenger'
                        ? 'bg-[#FFEDE0] text-[#E6631B]'
                        : 'text-[#3A4660] hover:bg-[#FFF5EC]'
                    }`}
                  >
                    <Home className="w-3.5 h-3.5" />
                    <span>Главная</span>
                  </Link>
                  <a
                    href={`${MAIN_SITE_ORIGIN}/#courses`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-[#3A4660] hover:bg-[#FFF5EC] hover:text-[#192541] transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5 text-[#6E7891]" />
                    <span>Курсы</span>
                  </a>
                  <a
                    href={`${MAIN_SITE_ORIGIN}/#about`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-[#3A4660] hover:bg-[#FFF5EC] hover:text-[#192541] transition-colors"
                  >
                    <Star className="w-3.5 h-3.5 text-[#6E7891]" />
                    <span>О центре</span>
                  </a>
                  <a
                    href={`${MAIN_SITE_ORIGIN}/#footer`}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-[#3A4660] hover:bg-[#FFF5EC] hover:text-[#192541] transition-colors"
                  >
                    <HelpCircle className="w-3.5 h-3.5 text-[#6E7891]" />
                    <span>FAQ</span>
                  </a>
                </nav>
              </>
            )}
          </div>

          {/* Navigation Links — Hidden on /login and inside personal cabinets */}
          {!isLogin && !isInsideLk && (
            <nav className="hidden md:flex items-center gap-6 lg:gap-8">
              {isHome ? (
                <>
                  <button
                    type="button"
                    onClick={() => document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="text-sm font-bold text-[#192541]/85 hover:text-[#FF895C] transition-colors cursor-pointer"
                  >
                    О центре
                  </button>
                  <button
                    type="button"
                    onClick={() => document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="text-sm font-bold text-[#192541]/85 hover:text-[#FF895C] transition-colors cursor-pointer"
                  >
                    Направления
                  </button>
                  <button
                    type="button"
                    onClick={() => document.getElementById('why-us')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="text-sm font-bold text-[#192541]/85 hover:text-[#FF895C] transition-colors cursor-pointer"
                  >
                    Преимущества
                  </button>
                  <button
                    type="button"
                    onClick={() => document.getElementById('footer')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="text-sm font-bold text-[#192541]/85 hover:text-[#FF895C] transition-colors cursor-pointer"
                  >
                    Контакты
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/"
                    className="text-sm font-semibold text-[#161F38]/80 hover:text-[#161F38] transition-colors"
                  >
                    Главная
                  </Link>
                  <Link
                    href="/student"
                    className={`text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                      pathname === '/student'
                        ? 'text-[#161F38] font-bold underline underline-offset-8 decoration-coralAccent decoration-2'
                        : 'text-[#161F38]/80 hover:text-[#161F38]'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 text-coralAccent" />
                    Ученик
                  </Link>
                  <Link
                    href="/teacher"
                    className={`text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                      pathname === '/teacher'
                        ? 'text-[#161F38] font-bold underline underline-offset-8 decoration-coralAccent decoration-2'
                        : 'text-[#161F38]/80 hover:text-[#161F38]'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 text-[#161F38]" />
                    Педагог
                  </Link>
                  <Link
                    href="/admin"
                    className={`text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                      pathname === '/admin'
                        ? 'text-[#161F38] font-bold underline underline-offset-8 decoration-coralAccent decoration-2'
                        : 'text-[#161F38]/80 hover:text-[#161F38]'
                    }`}
                  >
                    <Shield className="w-4 h-4 text-[#161F38]" />
                    Админка
                  </Link>
                  <Link
                    href={myMessengerUrl}
                    className={`text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                      pathname === '/messenger'
                        ? 'text-[#161F38] font-bold underline underline-offset-8 decoration-coralAccent decoration-2'
                        : 'text-[#161F38]/80 hover:text-[#161F38]'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 text-[#161F38]" />
                    Чат и ДЗ
                  </Link>
                </>
              )}
            </nav>
          )}

          {/* Right Section */}
          <div className="flex items-center gap-3">
            {isRoom ? (
              // Inside Video Lesson Room: Clean button to return to personal cabinet
              <Link
                href={
                  userRole === 'teacher'
                    ? (userId ? `/teacher?id=${userId}` : '/teacher')
                    : userRole === 'admin'
                    ? '/admin'
                    : userId
                    ? `/${userId}`
                    : '/student'
                }
                className="bg-[#C5E87D] hover:bg-[#B6DC67] text-[#161F38] font-black px-4 py-2 sm:px-5 sm:py-2.5 rounded-full text-xs tracking-tight transition-[background-color,transform,box-shadow] duration-140 ease-out-emil shadow-xs flex items-center gap-1.5 active:scale-[0.97] cursor-pointer whitespace-nowrap"
              >
                <GraduationCap className="w-3.5 h-3.5 text-[#161F38]" />
                <span>Личный кабинет</span>
              </Link>
            ) : isInsideLk ? (
              // Inside LK: Modern Messenger shortcut, Notifications Bell & Interactive Profile Capsule with Popover
              <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                {/* Notification Bell Quick Access */}
                <button
                  type="button"
                  onClick={async () => {
                    if (typeof window === 'undefined' || !('Notification' in window)) {
                      alert('Ваш браузер не поддерживает системные уведомления.');
                      return;
                    }
                    if (Notification.permission !== 'granted') {
                      const res = await Notification.requestPermission();
                      if (res === 'granted') {
                        playNotificationChime();
                        await showSystemNotification({
                          title: '🔔 Уведомления включены!',
                          body: 'Напоминания об уроках и сообщениях будут приходить сюда.',
                          url: pathname || '/',
                        });
                      }
                    } else {
                      playNotificationChime();
                      await showSystemNotification({
                        title: '🔔 АйДаУмничка',
                        body: 'Системные уведомления работают отлично!',
                        url: pathname || '/',
                      });
                    }
                  }}
                  title="Уведомления"
                  aria-label="Уведомления"
                  className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-all duration-140 border shadow-2xs active:scale-95 cursor-pointer shrink-0 bg-white hover:bg-[#FFF9F3] text-coralAccent border-[#EADBCC] hover:border-coralAccent/70 hover:shadow-xs"
                >
                  <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 text-coralAccent" />
                </button>

                {/* Messenger Quick Access — Circular button matching profile height & shape */}
                <Link
                  href={myMessengerUrl}
                  title="Мессенджер и чаты"
                  aria-label="Мессенджер и чаты"
                  className={`relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full transition-all duration-140 border shadow-2xs active:scale-95 cursor-pointer shrink-0 ${
                    pathname === '/messenger'
                      ? 'bg-gradient-to-tr from-[#FF6B4A] to-[#FFA259] text-white border-transparent shadow-xs shadow-orange-500/25 ring-2 ring-orange-400/20'
                      : 'bg-white hover:bg-[#FFF9F3] text-coralAccent border-[#EADBCC] hover:border-coralAccent/70 hover:shadow-xs'
                  }`}
                >
                  <MessageCircle className={`w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 ${pathname === '/messenger' ? 'text-white' : 'text-coralAccent'}`} />

                  {/* Unread Counter Badge (Floating circle on top right) */}
                  {unreadMessagesCount > 0 && (
                    <span className="absolute -top-1 -right-1 px-1 min-w-[18px] h-[18px] rounded-full bg-gradient-to-r from-red-500 to-rose-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white shadow-xs leading-none animate-pulse">
                      {unreadMessagesCount > 99 ? '99+' : unreadMessagesCount}
                    </span>
                  )}
                </Link>

                {/* Modern User Profile Menu (1:1 Inspiration Pill + Dropdown) */}
                <div className="relative" ref={profileMenuRef}>
                  <button
                    type="button"
                    onClick={() => setProfileOpen((prev) => !prev)}
                    className="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-[#FFF7EE] border border-[#F2E2D0] hover:border-coralAccent/60 hover:bg-[#FFF1E3] transition-[border-color,background-color,transform] duration-140 active:scale-[0.98] cursor-pointer select-none"
                    title="Меню профиля"
                  >
                    <div className="relative shrink-0">
                      <div
                        className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-xs text-white shadow-2xs ${
                          isActuallyAdmin
                            ? 'bg-[#7A4CE0]'
                            : isActuallyTeacher
                            ? 'bg-[#F47B2B]'
                            : 'bg-[#7AC142]'
                        }`}
                      >
                        {initialLetter}
                      </div>
                    </div>

                    <div className="hidden sm:flex flex-col items-start text-left min-w-0 max-w-[130px] md:max-w-[160px]">
                      <span
                        className="text-xs font-black text-[#192541] truncate w-full leading-tight"
                        suppressHydrationWarning
                      >
                        {displayName}
                      </span>
                    </div>

                    <ChevronDown
                      className={`w-3.5 h-3.5 text-[#6E7891] transition-transform duration-200 shrink-0 ${
                        profileOpen ? 'rotate-180 text-coralAccent' : ''
                      }`}
                    />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 top-full mt-2.5 w-60 bg-white rounded-[22px] border border-[#F2E2D0] shadow-[0_16px_40px_rgba(25,37,65,0.12)] p-2 z-50 animate-in fade-in zoom-in-95 duration-150 ease-out origin-top-right space-y-1">
                      <div className="px-2.5 py-2 flex items-center gap-2.5 border-b border-[#F5EBE0]">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center font-black text-sm text-white shrink-0 ${
                            isActuallyAdmin
                              ? 'bg-[#7A4CE0]'
                              : isActuallyTeacher
                              ? 'bg-[#F47B2B]'
                              : 'bg-[#7AC142]'
                          }`}
                        >
                          {initialLetter}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-black text-[#192541] truncate">{displayName}</div>
                          <div className="text-[11px] font-semibold text-[#6E7891] truncate">{roleLabel}</div>
                        </div>
                      </div>

                      <div className="pt-1 space-y-0.5">
                        <Link
                          href={myCabinetUrl}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#192541] hover:bg-[#FFF7EE] rounded-xl transition-colors cursor-pointer"
                        >
                          <User className="w-4 h-4 text-[#4A556E] shrink-0" />
                          <span>Мой кабинет</span>
                        </Link>

                        {isActuallyAdmin && (
                          <Link
                            href={`/${effectiveUserId || 'admin_head'}`}
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#192541] hover:bg-[#FFF7EE] rounded-xl transition-colors cursor-pointer"
                          >
                            <GraduationCap className="w-4 h-4 text-[#4A556E] shrink-0" />
                            <span>Кабинет ученика</span>
                          </Link>
                        )}

                        <Link
                          href={myMessengerUrl}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#192541] hover:bg-[#FFF7EE] rounded-xl transition-colors cursor-pointer"
                        >
                          <MessageCircle className="w-4 h-4 text-[#4A556E] shrink-0" />
                          <span>Сообщения</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => {
                            setProfileOpen(false);
                            openSupportTicketModal();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#192541] hover:bg-[#FFF7EE] rounded-xl transition-colors cursor-pointer text-left"
                        >
                          <Settings className="w-4 h-4 text-[#4A556E] shrink-0" />
                          <span>Поддержка и помощь</span>
                        </button>

                        <a
                          href={MAIN_SITE_ORIGIN}
                          className="flex items-center justify-between px-3 py-2 text-xs font-bold text-[#6E7891] hover:bg-[#FFF7EE] hover:text-[#192541] rounded-xl transition-colors"
                        >
                          <div className="flex items-center gap-2.5">
                            <ExternalLink className="w-4 h-4 text-[#8A95A8] shrink-0" />
                            <span>На сайт</span>
                          </div>
                          <span className="text-[10px] text-[#8A95A8]">↗</span>
                        </a>
                      </div>

                      <div className="border-t border-[#F5EBE0] my-1" />

                      <button
                        type="button"
                        onClick={() => {
                          setProfileOpen(false);
                          handleLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-[#E8631B] hover:bg-[#FFF4EC] rounded-xl transition-colors cursor-pointer text-left"
                      >
                        <LogOut className="w-4 h-4 text-[#E8631B] shrink-0" />
                        <span>Выйти</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : isLogin ? (
              <a
                href={MAIN_SITE_ORIGIN}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#161F38] bg-white border border-[#EADBCC] px-4 py-2 rounded-full hover:border-coralAccent transition-[border-color,box-shadow,transform] duration-140 ease-out-emil shadow-xs active:scale-[0.97]"
              >
                <span>← На главную</span>
              </a>
            ) : (
              // On landing page: White "Вход" + Coral-Orange "Регистрация" pills (matching reference)
              <div className="flex items-center gap-2.5">
                <a
                  href={LK_LOGIN_URL}
                  className="bg-white hover:bg-[#FFFBF7] text-[#192541] border border-[#E8D5C1] font-extrabold px-5 py-2.5 rounded-full text-xs transition-colors shadow-2xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#192541]" />
                  <span>Войти</span>
                </a>
                <a
                  href={`${LK_LOGIN_URL}?tab=register`}
                  className="bg-gradient-to-r from-[#FF8433] to-[#FF6C1A] hover:from-[#FF7521] hover:to-[#EF5D0B] text-white font-black px-5 py-2.5 rounded-full text-xs transition-all shadow-[0_6px_16px_rgba(255,116,33,0.3)] active:scale-[0.97] cursor-pointer whitespace-nowrap hidden sm:inline-flex"
                >
                  Регистрация
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
