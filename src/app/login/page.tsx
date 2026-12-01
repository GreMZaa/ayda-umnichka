'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  GraduationCap,
  UserCheck,
  Shield,
  ArrowRight,
  LogIn,
  UserPlus,
  Lock,
  Mail,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Zap,
  Check,
  Phone,
  X,
  ArrowLeft
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getLkUrl } from '@/lib/lkUrl';
import { getLkOrigin, getMainSiteOrigin } from '@/lib/publicOrigins';
import { getClientUserId, setClientUserId, issueNewUserId } from '@/lib/userSession';
import { sanitizeFioInput, validateFioField } from '@/lib/fioValidation';
import {
  formatCooldownRu,
  getPasswordResetCooldownRemainingMs,
  markPasswordResetSent,
  mapPasswordResetEmailError,
  PASSWORD_RESET_COOLDOWN_MS,
} from '@/lib/passwordResetCooldown';
import {
  isValidRegistrationEmail,
  normalizeEmailInput,
  registrationEmailErrorMessage,
} from '@/lib/emailValidation';

// Validate redirect path to prevent Open Redirect (CWE-601) and redirect loops
function getSafeRedirect(rawRedirect: string | null, fallback: string, userRole?: string): string {
  if (!rawRedirect) return fallback;
  if (rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && !rawRedirect.includes('\\')) {
    // Prevent redirecting back to login itself
    if (rawRedirect.startsWith('/login')) return fallback;
    // Prevent cross-role redirect loops
    if (userRole === 'student' && (rawRedirect.startsWith('/admin') || rawRedirect.startsWith('/teacher'))) {
      return fallback;
    }
    if (userRole === 'teacher' && rawRedirect.startsWith('/admin')) {
      return fallback;
    }
    return rawRedirect;
  }
  return fallback;
}

const MAIN_SITE_HOST = new URL(getMainSiteOrigin()).hostname;
const LK_ORIGIN = getLkOrigin();
const SESSION_CHECK_TIMEOUT_MS = 8000;

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const errorParam = searchParams.get('error');
  const authRequiredParam = searchParams.get('auth_required');
  const isLogout = searchParams.get('logout') === '1';
  const resetSuccessParam = searchParams.get('reset');

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loginScreenMode, setLoginScreenMode] = useState<'welcome' | 'credentials' | 'register'>('welcome');
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const [credentialsStep, setCredentialsStep] = useState<'identifier' | 'password'>('identifier');
  const [forgotMode, setForgotMode] = useState(false);
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher'>('student');
  const [isCheckingSession, setIsCheckingSession] = useState<boolean>(!isLogout && !authRequiredParam && !errorParam);
  
  // Form states
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [childName, setChildName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [pendingConfirmEmail, setPendingConfirmEmail] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [pendingRegMeta, setPendingRegMeta] = useState<{
    publicId: string;
    role: 'student' | 'teacher';
    fullName: string;
  } | null>(null);
  const [resetEmailCooldownMs, setResetEmailCooldownMs] = useState(0);
  const [errorMessage, setErrorMessage] = useState(
    errorParam === 'forbidden'
      ? 'Доступ ограничен. Войдите с соответствующими правами.'
      : authRequiredParam === '1'
      ? 'Для доступа к этому кабинету необходимо войти в систему.'
      : ''
  );
  const [successMessage, setSuccessMessage] = useState(
    resetSuccessParam === 'success'
      ? 'Пароль успешно изменён. Теперь войдите с новым паролем.'
      : ''
  );

  function resolveLoginEmail(raw: string): string {
    return raw.includes('@')
      ? raw.trim().toLowerCase()
      : `${raw.replace(/\D/g, '')}@aidaumnichka.ru`;
  }

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!emailOrPhone.trim()) {
      setErrorMessage('Укажите email или телефон, указанный при регистрации');
      return;
    }

    const cooldownLeft = getPasswordResetCooldownRemainingMs(emailOrPhone);
    if (cooldownLeft > 0) {
      setErrorMessage(
        `Письмо уже отправляли недавно. Повторная отправка через ${formatCooldownRu(cooldownLeft)}.`
      );
      setResetEmailCooldownMs(cooldownLeft);
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMessage('Сервис авторизации временно недоступен');
      return;
    }

    const email = resolveLoginEmail(emailOrPhone);
    setLoading(true);

    try {
      const redirectTo = getLkUrl('/login/reset-password');

      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailOrPhone, redirectTo }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || data.message || 'Не удалось отправить письмо');
      }

      markPasswordResetSent(emailOrPhone);
      setResetEmailCooldownMs(PASSWORD_RESET_COOLDOWN_MS);
      setSuccessMessage(
        `Письмо отправлено на ${email}. Откройте ссылку в письме — на следующей странице задайте новый пароль. Проверьте папку «Спам». Повторная отправка — не чаще чем раз в 5 минут.`
      );
    } catch (err: unknown) {
      setErrorMessage(mapPasswordResetEmailError((err as { message?: string })?.message));
      const left = getPasswordResetCooldownRemainingMs(emailOrPhone);
      if (left > 0) setResetEmailCooldownMs(left);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!forgotMode) {
      setResetEmailCooldownMs(0);
      return;
    }
    const tick = () => {
      setResetEmailCooldownMs(getPasswordResetCooldownRemainingMs(emailOrPhone));
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [forgotMode, emailOrPhone]);

  // 1. Enforce redirection from main landing domain to official LK subdomain
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.location.hostname === MAIN_SITE_HOST) {
      window.location.replace(`${LK_ORIGIN}/login${window.location.search}`);
    }
  }, []);

  // 2. Seamlessly restore active session so users don't have to re-enter password on refresh or when entering from main page
  useEffect(() => {
    // If the user arrived here because access was denied or required login, NEVER auto-redirect to avoid loops!
    if (typeof window === 'undefined' || isLogout || authRequiredParam === '1' || errorParam) {
      setIsCheckingSession(false);
      return;
    }

    const restoreSession = async () => {
      try {
        const savedRole =
          localStorage.getItem('aida_active_role') ||
          document.cookie.match(/(?:^|; )aida_active_role=([^;]*)/)?.[1];
        const savedUid =
          localStorage.getItem('aida_auth_user_id') ||
          localStorage.getItem('aida_user_id') ||
          document.cookie.match(/(?:^|; )aida_auth_user_id=([^;]*)/)?.[1] ||
          document.cookie.match(/(?:^|; )aida_user_id=([^;]*)/)?.[1];

        if (savedRole && savedUid) {
          // Keep cookies fresh for 30 days
          document.cookie = `aida_active_role=${savedRole}; path=/; max-age=2592000; SameSite=Lax`;
          document.cookie = `aida_auth_user_id=${encodeURIComponent(savedUid)}; path=/; max-age=2592000; SameSite=Lax`;
          document.cookie = `aida_user_id=${encodeURIComponent(savedUid)}; path=/; max-age=2592000; SameSite=Lax`;

          const fallback =
            savedRole === 'teacher'
              ? `/teacher?id=${encodeURIComponent(savedUid)}`
              : savedRole === 'admin'
              ? '/admin'
              : `/${encodeURIComponent(savedUid)}`;
          const dest = getSafeRedirect(redirectParam, fallback, savedRole);
          window.location.href = dest;
          return;
        }

        // Check Supabase session if not in localStorage (timeout if Supabase blocked/slow)
        if (isSupabaseConfigured) {
          const sessionResult = await Promise.race([
            supabase.auth.getSession(),
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), SESSION_CHECK_TIMEOUT_MS)),
          ]);
          if (!sessionResult) {
            return;
          }
          const { data } = sessionResult;
          if (data?.session?.user) {
            const authUser = data.session.user;
            const res = await fetch(`/api/user/bind?authUserId=${encodeURIComponent(authUser.id)}`).catch(() => null);
            const bindData = res ? await res.json().catch(() => null) : null;
            const role = bindData?.binding?.role || 'student';
            const pubId = bindData?.binding?.public_id || authUser.id;

            localStorage.setItem('aida_active_role', role);
            localStorage.setItem('aida_auth_user_id', pubId);
            localStorage.setItem('aida_user_id', pubId);
            if (bindData?.binding?.full_name) {
              localStorage.setItem('aida_full_name', bindData.binding.full_name);
            }
            if (bindData?.binding?.balance_lessons !== undefined) {
              localStorage.setItem('aida_student_balance', String(bindData.binding.balance_lessons));
            }

            document.cookie = `aida_active_role=${role}; path=/; max-age=2592000; SameSite=Lax`;
            document.cookie = `aida_auth_user_id=${encodeURIComponent(pubId)}; path=/; max-age=2592000; SameSite=Lax`;
            document.cookie = `aida_user_id=${encodeURIComponent(pubId)}; path=/; max-age=2592000; SameSite=Lax`;

            const fallback =
              role === 'teacher'
                ? `/teacher?id=${encodeURIComponent(pubId)}`
                : role === 'admin'
                ? '/admin'
                : `/${encodeURIComponent(pubId)}`;
            const dest = getSafeRedirect(redirectParam, fallback, role);
            window.location.href = dest;
            return;
          }
        }
      } catch (err) {
        console.warn('Session restore check error:', err);
      } finally {
        setIsCheckingSession(false);
      }
    };

    restoreSession();
  }, [isLogout, redirectParam, authRequiredParam, errorParam]);

  // Select registration role from the right block (admin registration is strictly forbidden)
  const handleSelectRegistrationRole = (role: 'student' | 'teacher') => {
    setSelectedRole(role);
    setTab('register');
    if (role === 'teacher') {
      setChildName('');
    }
    setErrorMessage('');
    setSuccessMessage('');
  };

  // Handle standard login/register via Supabase without email confirmation
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);

    try {
      if (tab === 'register') {
        // Registration
        if (!emailOrPhone || !password || !fullName) {
          setErrorMessage('Пожалуйста, заполните все обязательные поля');
          setLoading(false);
          return;
        }

        const parentFioError =
          selectedRole === 'student'
            ? validateFioField(fullName, 'ФИО родителя')
            : validateFioField(fullName, 'ФИО педагога');
        if (parentFioError) {
          setErrorMessage(parentFioError);
          setLoading(false);
          return;
        }

        if (selectedRole === 'student') {
          const childFioError = validateFioField(childName, 'ФИО ученика');
          if (childFioError) {
            setErrorMessage(childFioError);
            setLoading(false);
            return;
          }
        }

        if (!isValidRegistrationEmail(emailOrPhone)) {
          setErrorMessage(registrationEmailErrorMessage());
          setLoading(false);
          return;
        }

        const email = normalizeEmailInput(emailOrPhone);

        const publicId = issueNewUserId();

        // 1. Call server API to create Supabase user with email_confirm: true (no confirmation email needed!)
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            fullName,
            childName,
            role: selectedRole,
            publicId,
          }),
        });

        const resData = await res.json();

        if (!res.ok) {
          throw new Error(resData.error || 'Ошибка регистрации');
        }

        if (resData?.requiresEmailConfirmation) {
          const cleanName = fullName.trim();
          setPendingConfirmEmail(email);
          setPendingRegMeta({
            publicId,
            role: selectedRole,
            fullName: cleanName,
          });
          setOtpCode('');
          setErrorMessage('');
          setSuccessMessage(
            `Мы отправили 6-значный код подтверждения на ${email}. Введите его ниже — переходить по ссылкам не нужно.`
          );
          setLoading(false);
          return;
        }

        // 2. Immediately sign in to create browser session
        if (isSupabaseConfigured) {
          try {
            await supabase.auth.signInWithPassword({
              email,
              password,
            });
          } catch (signInErr) {
            console.warn('Auto sign-in fallback:', signInErr);
          }
        }

        // 3. Save local active role and verified auth user ID
        const displayName = `${fullName}${childName ? ` (ребёнок: ${childName})` : ''}`.trim();
        const cleanName = fullName.trim() || displayName.replace(/\s*\(.*?\)$/, '').trim();
        localStorage.setItem('aida_active_role', selectedRole);
        localStorage.setItem('aida_full_name', cleanName);
        localStorage.setItem('aida_student_balance', selectedRole === 'student' ? '1' : '0');
        document.cookie = `aida_active_role=${selectedRole}; path=/; max-age=2592000; SameSite=Lax`;
        document.cookie = `aida_auth_user_id=${encodeURIComponent(publicId)}; path=/; max-age=2592000; SameSite=Lax`;
        document.cookie = `aida_user_id=${encodeURIComponent(publicId)}; path=/; max-age=2592000; SameSite=Lax`;

        setTimeout(() => {
          const fallback = selectedRole === 'teacher' ? `/teacher?id=${publicId}` : `/${publicId}`;
          const safeDest = getSafeRedirect(redirectParam, fallback);
          window.location.href = safeDest;
        }, 300);
      } else {
        // Login
        if (!emailOrPhone || !password) {
          setErrorMessage('Укажите email/телефон и пароль');
          setLoading(false);
          return;
        }

        const email = emailOrPhone.includes('@')
          ? emailOrPhone.trim().toLowerCase()
          : `${emailOrPhone.replace(/\D/g, '')}@aidaumnichka.ru`;

        let targetId = '';
        let userRole = 'student';

        if (isSupabaseConfigured) {
          try {
            const authTimeoutPromise = new Promise<{ data: null; error: { message: string } }>((_, reject) =>
              setTimeout(
                () => reject(new Error('Превышено время ожидания ответа сервера. Пожалуйста, попробуйте еще раз.')),
                12000
              )
            );

            const { data: signInData, error } = (await Promise.race([
              supabase.auth.signInWithPassword({ email, password }),
              authTimeoutPromise,
            ])) as any;

            if (error) {
              setErrorMessage(
                error.message.includes('Invalid login credentials')
                  ? 'Неверный email/телефон или пароль'
                  : error.message
              );
              setLoading(false);
              return;
            }

            if (signInData?.user) {
              // 1. Authoritative server check with service role key support
              let binding: any = null;
              try {
                const res = await fetch(`/api/user/bind?authUserId=${encodeURIComponent(signInData.user.id)}`);
                const bindRes = await res.json();
                if (bindRes?.binding) binding = bindRes.binding;
              } catch (_) {}

              // 2. Direct client query fallback
              if (!binding) {
                const { data: directBinding } = await supabase
                  .from('user_bindings')
                  .select('public_id, role, full_name, balance_lessons')
                  .eq('auth_user_id', signInData.user.id)
                  .maybeSingle();
                binding = directBinding;
              }

              const metaRole = (signInData.user.user_metadata as any)?.role;
              const metaPublicId = (signInData.user.user_metadata as any)?.public_id;
              const metaFullName = (signInData.user.user_metadata as any)?.full_name;

              if (binding?.public_id || metaPublicId) {
                targetId = binding?.public_id || metaPublicId;
                setClientUserId(targetId);
              }
              if (binding?.role || metaRole) {
                userRole = binding?.role || metaRole;
              }
              if (binding?.full_name || metaFullName) {
                const rawName = binding?.full_name || metaFullName;
                const cleanFullName = rawName.replace(/\s*\(.*?\)$/, '').trim() || rawName;
                localStorage.setItem('aida_full_name', cleanFullName);
              }
              if (binding?.balance_lessons !== undefined) {
                localStorage.setItem('aida_student_balance', binding.balance_lessons.toString());
              }
            }
          } catch (authErr: any) {
            setErrorMessage(authErr?.message || 'Ошибка авторизации. Попробуйте еще раз.');
            setLoading(false);
            return;
          }
        }

        if (!targetId) {
          targetId = getClientUserId() || issueNewUserId();
        }

        // Save role and verified auth cookies
        localStorage.setItem('aida_active_role', userRole);
        localStorage.setItem('aida_auth_user_id', targetId);
        localStorage.setItem('aida_user_id', targetId);
        document.cookie = `aida_active_role=${userRole}; path=/; max-age=2592000; SameSite=Lax`;
        document.cookie = `aida_auth_user_id=${encodeURIComponent(targetId)}; path=/; max-age=2592000; SameSite=Lax`;
        document.cookie = `aida_user_id=${encodeURIComponent(targetId)}; path=/; max-age=2592000; SameSite=Lax`;
        window.dispatchEvent(new Event('aida-user-updated'));

        setTimeout(() => {
          const fallback =
            userRole === 'teacher'
              ? `/teacher?id=${targetId}`
              : userRole === 'admin'
              ? '/admin'
              : `/${targetId}`;
          let safeDest = getSafeRedirect(redirectParam, fallback, userRole);
          if (userRole === 'teacher' && !safeDest.includes('id=')) {
            safeDest = `/teacher?id=${targetId}`;
          } else if (userRole === 'student' && safeDest === '/student') {
            safeDest = `/${targetId}`;
          }
          // Direct hard navigation guarantees all cookies are sent to middleware
          window.location.href = safeDest;
        }, 200);
      }
    } catch (err: unknown) {
      const errObj = err as { message?: string };
      setErrorMessage(errObj?.message || 'Ошибка авторизации. Попробуйте еще раз.');
      setLoading(false);
    }
  };

  const handleVerifySignupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingConfirmEmail) return;
    const cleanCode = otpCode.replace(/\D/g, '').trim();
    if (cleanCode.length !== 6) {
      setErrorMessage('Введите 6-значный цифровой код из письма');
      return;
    }

    setErrorMessage('');
    setLoading(true);
    try {
      const { error: verifyErr } = await supabase.auth.verifyOtp({
        email: pendingConfirmEmail,
        token: cleanCode,
        type: 'signup',
      });

      if (verifyErr) {
        setErrorMessage('Неверный или устаревший код. Проверьте 6 цифр из письма.');
        setLoading(false);
        return;
      }

      const role = pendingRegMeta?.role || selectedRole;
      const pubId = pendingRegMeta?.publicId || issueNewUserId();
      const cleanName = pendingRegMeta?.fullName || fullName.trim();

      localStorage.setItem('aida_active_role', role);
      localStorage.setItem('aida_auth_user_id', pubId);
      localStorage.setItem('aida_user_id', pubId);
      if (cleanName) localStorage.setItem('aida_full_name', cleanName);
      localStorage.setItem('aida_student_balance', role === 'student' ? '1' : '0');
      document.cookie = `aida_active_role=${role}; path=/; max-age=2592000; SameSite=Lax`;
      document.cookie = `aida_auth_user_id=${encodeURIComponent(pubId)}; path=/; max-age=2592000; SameSite=Lax`;
      document.cookie = `aida_user_id=${encodeURIComponent(pubId)}; path=/; max-age=2592000; SameSite=Lax`;
      window.dispatchEvent(new Event('aida-user-updated'));

      const fallback = role === 'teacher' ? `/teacher?id=${pubId}` : `/${pubId}`;
      const safeDest = getSafeRedirect(redirectParam, fallback, role);
      window.location.href = safeDest;
    } catch (err: any) {
      setErrorMessage(err?.message || 'Ошибка проверки кода');
      setLoading(false);
    }
  };

  if (isCheckingSession) {
    return (
      <div className="w-full min-h-[calc(100dvh-4rem)] sm:min-h-[calc(100dvh-5rem)] flex items-center justify-center bg-[#FFF5EB] px-4">
        <div className="bg-white rounded-[28px] p-7 sm:p-9 border border-[#F3E2D1] shadow-[0_18px_45px_rgba(22,31,56,0.06)] flex flex-col items-center gap-3 animate-in fade-in duration-200">
          <div className="w-8 h-8 border-3 border-[#F47B2B] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-black text-[#161F38]">Вход в личный кабинет...</p>
        </div>
      </div>
    );
  }

  const openCredentials = (method: 'email' | 'phone') => {
    setTab('login');
    setForgotMode(false);
    setPendingConfirmEmail(null);
    setErrorMessage('');
    setSuccessMessage('');
    setLoginMethod(method);
    setCredentialsStep('identifier');
    setLoginScreenMode('credentials');
  };

  const openRegister = (role: 'student' | 'teacher') => {
    handleSelectRegistrationRole(role);
    setLoginScreenMode('register');
  };

  const returnToWelcome = () => {
    setTab('login');
    setForgotMode(false);
    setPendingConfirmEmail(null);
    setCredentialsStep('identifier');
    setErrorMessage('');
    setLoginScreenMode('welcome');
  };

  const handleIdentifierNext = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!emailOrPhone.trim()) {
      setErrorMessage(
        loginMethod === 'phone'
          ? 'Введите номер телефона'
          : 'Введите email или номер телефона'
      );
      return;
    }
    setCredentialsStep('password');
  };

  const showWelcome =
    loginScreenMode === 'welcome' &&
    tab === 'login' &&
    !forgotMode &&
    !pendingConfirmEmail;

  return (
    <div className="w-full min-h-[calc(100dvh-4rem)] sm:min-h-[calc(100dvh-5rem)] bg-[#FFF5EB] flex items-center justify-center px-3 py-6 sm:p-6">
      {showWelcome ? (
        /* ── Welcome Card (matches warm pastel inspiration, mobile-first) ── */
        <div className="w-full max-w-[430px] bg-white rounded-[32px] border border-[#F3E2D1] shadow-[0_20px_50px_rgba(22,31,56,0.06)] px-5 py-6 sm:px-8 sm:py-8 relative overflow-hidden">
          {/* Subtle top back link */}
          <div className="flex items-center justify-between mb-3">
            <a
              href={getMainSiteOrigin()}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#9A8A7C] hover:text-[#F47B2B] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>На сайт</span>
            </a>
            <span className="text-[11px] font-bold text-[#B3A294]">Вход</span>
          </div>

          {/* Brand Header */}
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#F5E0CC] bg-[#FFF8F1] shrink-0 shadow-2xs">
              <Image
                src="/logo.png"
                alt="АйДаУмничка"
                width={48}
                height={48}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left">
              <div className="text-xl font-black text-[#1E2538] leading-tight tracking-tight">
                АйДаУмничка
              </div>
              <div className="text-xs font-semibold text-[#8A7D72]">
                Личный кабинет
              </div>
            </div>
          </div>

          {/* Warm Pastel Books & Apple Illustration */}
          <div className="relative mx-auto w-full max-w-[260px] h-[118px] mb-3 flex items-end justify-center">
            <div className="absolute inset-x-0 bottom-0 h-16 bg-[#FFF4E8] rounded-[28px] opacity-80" />
            <svg
              viewBox="0 0 240 120"
              className="relative z-10 w-[210px] h-[112px]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              {/* Decorative leaves */}
              <path d="M56 96C46 90 42 79 48 72C56 76 60 87 56 96Z" fill="#9BB67A" />
              <path d="M184 96C194 90 198 79 192 72C184 76 180 87 184 96Z" fill="#9BB67A" />
              {/* Bottom orange book */}
              <rect x="64" y="84" width="112" height="20" rx="6" fill="#F47B2B" />
              <rect x="74" y="88" width="94" height="12" rx="3" fill="#FFF7EE" />
              <rect x="64" y="84" width="16" height="20" rx="5" fill="#E0651A" />
              {/* Top peach book */}
              <rect x="74" y="64" width="96" height="19" rx="6" fill="#F6B985" />
              <rect x="84" y="68" width="78" height="11" rx="3" fill="#FFFBF5" />
              <rect x="74" y="64" width="15" height="19" rx="5" fill="#E89D61" />
              {/* Apple */}
              <circle cx="122" cy="46" r="16" fill="#F47B2B" />
              <ellipse cx="116" cy="42" rx="4" ry="7" fill="#FA9D5E" opacity="0.55" />
              <path d="M122 30C122 25 125 20 129 19" stroke="#7A5638" strokeWidth="2.5" strokeLinecap="round" />
              <path d="M123 28C129 22 136 23 137 29C131 32 126 31 123 28Z" fill="#89A963" />
            </svg>
          </div>

          {/* Welcome Heading */}
          <div className="text-center space-y-1.5 mb-5">
            <h1 className="text-2xl font-black text-[#1E2538] tracking-tight">
              Добро пожаловать!
            </h1>
            <p className="text-sm text-[#7D736A] leading-snug">
              Войдите в свой аккаунт,<br />чтобы продолжить
            </p>
          </div>

          {/* Feedback messages if redirected with error/success */}
          {errorMessage && (
            <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
              <span className="leading-snug">{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-3 p-3 bg-[#EAF7CF] border border-[#D5ECA3] rounded-2xl text-xs text-[#456512] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#5C8519]" />
              <span className="leading-snug">{successMessage}</span>
            </div>
          )}

          {/* Primary & Secondary Login Method Buttons */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => openCredentials('email')}
              className="w-full min-h-[50px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-bold text-[15px] rounded-full shadow-[0_8px_20px_rgba(244,123,43,0.28)] transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span>Войти по email</span>
            </button>

            <button
              type="button"
              onClick={() => openCredentials('phone')}
              className="w-full min-h-[50px] bg-[#FBF3EC] hover:bg-[#F6E8DC] border border-[#F0DFCE] text-[#1E2538] font-bold text-[15px] rounded-full transition-[background-color,transform] duration-150 active:scale-[0.98] flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Phone className="w-4 h-4 shrink-0 text-[#5C534A]" />
              <span>Войти по телефону</span>
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#EFE3D7]" />
            <span className="text-xs font-semibold text-[#9E9085]">или создать кабинет</span>
            <div className="flex-1 h-px bg-[#EFE3D7]" />
          </div>

          {/* Quick Role Registration Pills */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => openRegister('student')}
              className="min-h-[46px] px-3 py-2 rounded-2xl border border-[#EFE0D2] bg-white hover:bg-[#FFF8F1] hover:border-[#F47B2B]/50 transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-xs font-extrabold text-[#1E2538] cursor-pointer shadow-2xs"
            >
              <GraduationCap className="w-4 h-4 text-[#F47B2B] shrink-0" />
              <span>Ученик</span>
            </button>
            <button
              type="button"
              onClick={() => openRegister('teacher')}
              className="min-h-[46px] px-3 py-2 rounded-2xl border border-[#EFE0D2] bg-white hover:bg-[#F5F9FF] hover:border-[#2B6CB0]/50 transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-xs font-extrabold text-[#1E2538] cursor-pointer shadow-2xs"
            >
              <UserCheck className="w-4 h-4 text-[#2B6CB0] shrink-0" />
              <span>Педагог</span>
            </button>
          </div>

          <p className="mt-5 text-center text-[11px] text-[#9A8D81]">
            Есть вопросы? Обратитесь к{' '}
            <a href={getMainSiteOrigin()} className="font-bold text-[#F47B2B] hover:underline">
              администратору центра
            </a>
          </p>
        </div>
      ) : (
        /* ── Step 2 / Credentials / Recovery / Registration Card ── */
        <div className="w-full max-w-[660px] bg-white rounded-[30px] border border-[#F3E2D1] shadow-[0_20px_50px_rgba(22,31,56,0.07)] overflow-hidden grid grid-cols-1 sm:grid-cols-12">
          {/* Left Warm Pastel Decorative Strip (desktop/tablet) */}
          <div className="hidden sm:flex sm:col-span-4 bg-[#FBF2EA] border-r border-[#F3E2D1] p-5 flex-col items-center justify-between relative overflow-hidden">
            <div className="w-full flex items-center gap-2">
              <div className="w-8 h-8 rounded-full overflow-hidden border border-[#F2D9C2] bg-white shrink-0">
                <Image src="/logo.png" alt="АйДаУмничка" width={32} height={32} className="w-full h-full object-cover" />
              </div>
              <span className="text-xs font-black text-[#1E2538] truncate">АйДаУмничка</span>
            </div>

            {/* Cup with pencils & leaves illustration */}
            <svg
              viewBox="0 0 140 160"
              className="w-32 h-36 my-4"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="70" cy="84" r="52" fill="#F5E5D6" opacity="0.7" />
              {/* Leaves */}
              <path d="M44 92C33 82 33 67 43 58C52 66 53 81 44 92Z" fill="#9BB67A" />
              <path d="M96 92C107 82 107 67 97 58C88 66 87 81 96 92Z" fill="#89A963" />
              {/* Left pencil */}
              <g transform="rotate(-14 55 62)">
                <rect x="49" y="34" width="12" height="58" rx="3" fill="#F6B985" />
                <polygon points="49,34 55,20 61,34" fill="#FBE3CC" />
                <polygon points="53,25 55,20 57,25" fill="#5D4B3E" />
              </g>
              {/* Right pencil */}
              <g transform="rotate(14 85 62)">
                <rect x="79" y="32" width="12" height="60" rx="3" fill="#F47B2B" />
                <polygon points="79,32 85,18 91,32" fill="#FBE3CC" />
                <polygon points="83,23 85,18 87,23" fill="#5D4B3E" />
              </g>
              {/* Cup */}
              <path d="M42 84H98L91 128C90 133 85 137 80 137H60C55 137 50 133 49 128L42 84Z" fill="#F8C89C" />
              <rect x="39" y="80" width="62" height="8" rx="4" fill="#F3B885" />
            </svg>

            <div className="text-center">
              <p className="text-[11px] font-bold text-[#8A7D72]">
                {tab === 'register'
                  ? selectedRole === 'student'
                    ? 'Кабинет ученика (+1 урок)'
                    : 'Кабинет педагога'
                  : 'Безопасный вход'}
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="sm:col-span-8 p-5 sm:p-7 flex flex-col justify-between">
            <div>
              {/* Card Header with Close / Back button */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="sm:hidden w-8 h-8 rounded-full overflow-hidden border border-[#F2D9C2] shrink-0">
                    <Image src="/logo.png" alt="АйДаУмничка" width={32} height={32} className="w-full h-full object-cover" />
                  </div>
                  <h1 className="text-lg sm:text-xl font-black text-[#1E2538] tracking-tight">
                    {pendingConfirmEmail
                      ? 'Подтверждение почты'
                      : forgotMode
                      ? 'Восстановление пароля'
                      : tab === 'register'
                      ? 'Создание кабинета'
                      : 'Вход в личный кабинет'}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={returnToWelcome}
                  aria-label="Закрыть"
                  className="w-9 h-9 rounded-full bg-[#FBF3EC] hover:bg-[#F3E2D1] text-[#6B6158] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Role Switcher when registering */}
              {tab === 'register' && !pendingConfirmEmail && (
                <div className="flex bg-[#FBF3EC] p-1 rounded-2xl border border-[#F0DFCE] mb-4">
                  <button
                    type="button"
                    onClick={() => handleSelectRegistrationRole('student')}
                    className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      selectedRole === 'student'
                        ? 'bg-white text-[#1E2538] shadow-xs'
                        : 'text-[#7D736A] hover:text-[#1E2538]'
                    }`}
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-[#F47B2B]" />
                    <span>Ученик (+1 урок)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectRegistrationRole('teacher')}
                    className={`flex-1 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      selectedRole === 'teacher'
                        ? 'bg-white text-[#1E2538] shadow-xs'
                        : 'text-[#7D736A] hover:text-[#1E2538]'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#2B6CB0]" />
                    <span>Педагог</span>
                  </button>
                </div>
              )}

              {/* Feedback messages */}
              {errorMessage && (
                <div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span className="leading-snug">{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="mb-3 p-3 bg-[#EAF7CF] border border-[#D5ECA3] rounded-2xl text-xs text-[#456512] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#5C8519]" />
                  <span className="leading-snug">{successMessage}</span>
                </div>
              )}

              {/* 6-digit OTP verification */}
              {pendingConfirmEmail ? (
                <form onSubmit={handleVerifySignupOtp} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#1E2538] block">
                      6-значный код из письма ({pendingConfirmEmail})
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      autoFocus
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      className="w-full bg-[#FBF3EC] border-2 border-[#F47B2B]/50 rounded-2xl px-4 py-3 text-center text-2xl font-black tracking-[0.4em] font-mono text-[#1E2538] placeholder-[#B0A194] focus:outline-none focus:border-[#F47B2B]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || otpCode.length < 6}
                    className="w-full min-h-[48px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-bold text-sm rounded-full shadow-[0_8px_20px_rgba(244,123,43,0.25)] transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                        <span>Проверяем код...</span>
                      </>
                    ) : (
                      <>
                        <span>Подтвердить и войти</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingConfirmEmail(null);
                      setOtpCode('');
                      setErrorMessage('');
                      setSuccessMessage('');
                    }}
                    className="w-full text-xs font-bold text-[#7D736A] hover:text-[#1E2538] py-1 cursor-pointer"
                  >
                    ← Указать другой email
                  </button>
                </form>
              ) : tab === 'login' && !forgotMode && credentialsStep === 'identifier' ? (
                /* ── Step 1 of Login: Email or Phone + "Далее →" (exact match to inspiration) ── */
                <form onSubmit={handleIdentifierNext} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-extrabold text-[#1E2538] block">
                      {loginMethod === 'phone' ? 'Номер телефона' : 'Email или номер телефона'}
                    </label>
                    <input
                      type={loginMethod === 'phone' ? 'tel' : 'text'}
                      inputMode={loginMethod === 'phone' ? 'tel' : 'email'}
                      autoComplete="username"
                      autoFocus
                      required
                      value={emailOrPhone}
                      onChange={(e) => setEmailOrPhone(e.target.value)}
                      placeholder={
                        loginMethod === 'phone'
                          ? '+7 (927) 000-00-00'
                          : 'user@mail.ru или +7 (927) 000-00-00'
                      }
                      className="w-full min-h-[48px] bg-[#FBF3EC] border border-[#EFE0D2] rounded-2xl px-4 py-3 text-base sm:text-sm text-[#1E2538] placeholder-[#A5978B] focus:outline-none focus:border-[#F47B2B] focus:bg-white transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[48px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-bold text-[15px] rounded-full shadow-[0_8px_20px_rgba(244,123,43,0.28)] transition-all active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Далее</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true);
                        setErrorMessage('');
                        setSuccessMessage('');
                        setPassword('');
                      }}
                      className="text-xs font-bold text-[#7D736A] hover:text-[#F47B2B] transition-colors cursor-pointer"
                    >
                      Забыли пароль?
                    </button>
                  </div>
                </form>
              ) : (
                /* ── Step 2 of Login (Password), Forgot Password, or Registration ── */
                <form
                  onSubmit={forgotMode ? handleForgotPassword : handleAuthSubmit}
                  className="space-y-3"
                >
                  {tab === 'login' && !forgotMode && (
                    <div className="flex items-center justify-between gap-2 bg-[#FBF3EC] border border-[#EFE0D2] rounded-2xl px-3.5 py-2.5">
                      <span className="text-xs font-bold text-[#1E2538] truncate">
                        {emailOrPhone}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setCredentialsStep('identifier');
                          setErrorMessage('');
                        }}
                        className="text-xs font-bold text-[#F47B2B] hover:underline shrink-0 cursor-pointer"
                      >
                        Изменить
                      </button>
                    </div>
                  )}

                  {tab === 'register' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <label className="text-xs font-extrabold text-[#1E2538] block">
                          {selectedRole === 'student' ? 'ФИО родителя:' : 'ФИО педагога:'}
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(sanitizeFioInput(e.target.value))}
                          placeholder="Иванов Иван Иванович"
                          className="w-full min-h-[44px] bg-[#FBF3EC] border border-[#EFE0D2] rounded-2xl px-3.5 py-2 text-base sm:text-xs text-[#1E2538] placeholder-[#A5978B] focus:outline-none focus:border-[#F47B2B] focus:bg-white"
                        />
                      </div>
                      {selectedRole === 'student' && (
                        <div className="space-y-1">
                          <label className="text-xs font-extrabold text-[#1E2538] block">
                            ФИО ученика:
                          </label>
                          <input
                            type="text"
                            required
                            value={childName}
                            onChange={(e) => setChildName(sanitizeFioInput(e.target.value))}
                            placeholder="Петрова Мария Сергеевна"
                            className="w-full min-h-[44px] bg-[#FBF3EC] border border-[#EFE0D2] rounded-2xl px-3.5 py-2 text-base sm:text-xs text-[#1E2538] placeholder-[#A5978B] focus:outline-none focus:border-[#F47B2B] focus:bg-white"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {(tab === 'register' || forgotMode) && (
                    <div className="space-y-1">
                      <label className="text-xs font-extrabold text-[#1E2538] block">
                        {tab === 'register' ? 'Email:' : 'Email или номер телефона:'}
                      </label>
                      <input
                        type={tab === 'register' ? 'email' : 'text'}
                        inputMode={tab === 'register' ? 'email' : 'text'}
                        autoComplete={tab === 'register' ? 'email' : 'username'}
                        required
                        value={emailOrPhone}
                        onChange={(e) => setEmailOrPhone(e.target.value)}
                        placeholder={
                          tab === 'register' ? 'user@mail.ru' : 'user@mail.ru или +7 (927) 000-00-00'
                        }
                        className="w-full min-h-[46px] bg-[#FBF3EC] border border-[#EFE0D2] rounded-2xl px-4 py-2.5 text-base sm:text-sm text-[#1E2538] placeholder-[#A5978B] focus:outline-none focus:border-[#F47B2B] focus:bg-white"
                      />
                    </div>
                  )}

                  {!forgotMode && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-xs font-extrabold text-[#1E2538] block">
                          Пароль
                        </label>
                        {tab === 'login' && (
                          <button
                            type="button"
                            onClick={() => {
                              setForgotMode(true);
                              setErrorMessage('');
                              setSuccessMessage('');
                              setPassword('');
                            }}
                            className="text-xs font-bold text-[#F47B2B] hover:underline cursor-pointer"
                          >
                            Забыли пароль?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          autoFocus={tab === 'login'}
                          autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full min-h-[48px] bg-[#FBF3EC] border border-[#EFE0D2] rounded-2xl px-4 pr-11 py-3 text-base sm:text-sm text-[#1E2538] placeholder-[#A5978B] focus:outline-none focus:border-[#F47B2B] focus:bg-white font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9E9085] hover:text-[#1E2538] cursor-pointer p-1"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {forgotMode && (
                    <p className="text-[11px] text-[#7D736A] leading-snug">
                      Мы отправим письмо со ссылкой для сброса пароля. Повторная отправка — не чаще 1 раза в 5 минут.
                      {resetEmailCooldownMs > 0 && (
                        <span className="block mt-1 font-bold text-[#1E2538]">
                          Подождите {formatCooldownRu(resetEmailCooldownMs)}
                        </span>
                      )}
                    </p>
                  )}

                  <div className="pt-1 space-y-2">
                    <button
                      type="submit"
                      disabled={loading || (forgotMode && resetEmailCooldownMs > 0)}
                      className="w-full min-h-[48px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-bold text-[15px] rounded-full shadow-[0_8px_20px_rgba(244,123,43,0.28)] transition-all flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-75 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                          <span>{forgotMode ? 'Отправка...' : 'Выполняется вход...'}</span>
                        </>
                      ) : forgotMode ? (
                        resetEmailCooldownMs > 0 ? (
                          <span>Подождите {formatCooldownRu(resetEmailCooldownMs)}</span>
                        ) : (
                          <>
                            <span>Отправить ссылку</span>
                            <ArrowRight className="w-4 h-4" />
                          </>
                        )
                      ) : (
                        <>
                          <span>
                            {tab === 'register'
                              ? `Создать (${selectedRole === 'student' ? 'Ученик' : 'Педагог'})`
                              : 'Войти в кабинет'}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    {forgotMode && (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotMode(false);
                          setErrorMessage('');
                        }}
                        className="w-full py-2 text-xs font-bold text-[#7D736A] hover:text-[#1E2538] cursor-pointer"
                      >
                        ← Вернуться ко входу
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-[#FFF7EE] flex items-center justify-center text-xs font-bold text-[#6B758E]">Загрузка...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
