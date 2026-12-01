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
  Check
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
      <div className="w-full h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-5rem)] flex items-center justify-center bg-[#FFF7EE]">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#F2E0CF] shadow-sm flex flex-col items-center gap-3 animate-in fade-in duration-200">
          <div className="w-8 h-8 border-3 border-coralAccent border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-black text-[#161F38]">Вход в личный кабинет...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-[calc(100dvh-4rem)] sm:h-[calc(100dvh-5rem)] overflow-hidden bg-[#FFF7EE] flex items-center justify-center p-2 sm:p-4 select-none">
      <div className="w-full max-w-4xl max-h-[calc(100dvh-4.5rem)] sm:max-h-[calc(100dvh-5.5rem)] bg-white rounded-[24px] sm:rounded-[28px] border border-[#F2E0CF] shadow-[0_16px_40px_rgba(22,31,56,0.06)] overflow-y-auto lg:overflow-hidden flex flex-col justify-center">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          
          {/* Left Column: Interactive Supabase Auth Form */}
          <div className="lg:col-span-7 p-4 sm:p-5 lg:p-6 flex flex-col justify-between">
            <div>
              {/* Back Link */}
              <div className="flex items-center justify-between pb-1.5">
                <a
                  href={getMainSiteOrigin()}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#8A95A8] hover:text-coralAccent transition-colors duration-140"
                >
                  <span>←</span>
                  <span>На главную</span>
                </a>
              </div>

              {/* Title */}
              <div className="space-y-0.5 pb-2">
                <h1 className="text-lg sm:text-xl font-black text-[#161F38] tracking-tight">
                  {tab === 'register' ? 'Быстрая регистрация' : 'Вход в личный кабинет'}
                </h1>
                <p className="text-[11px] text-[#6B758E]">
                  {tab === 'register'
                    ? `Создание кабинета: ${selectedRole === 'student' ? 'Ученик (+1 урок)' : 'Педагог'}`
                    : 'Онлайн-занятия, интерактивная доска, баланс и связь с педагогом'}
                </p>
              </div>

              {/* Tabs: Login vs Register */}
              <div className="flex bg-[#FFF8F1] p-1 rounded-2xl border border-[#F2DECE] mb-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setForgotMode(false);
                    setPendingConfirmEmail(null);
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-black transition-[background-color,color,box-shadow] duration-140 ease-out-emil active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer ${
                    tab === 'login'
                      ? 'bg-white text-[#161F38] shadow-xs'
                      : 'text-[#6B758E] hover:text-[#161F38]'
                  }`}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Вход</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setForgotMode(false);
                    setPendingConfirmEmail(null);
                    setErrorMessage('');
                    setSuccessMessage('');
                  }}
                  className={`flex-1 py-1.5 rounded-xl text-xs font-black transition-[background-color,color,box-shadow] duration-140 ease-out-emil active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer ${
                    tab === 'register'
                      ? 'bg-white text-[#161F38] shadow-xs'
                      : 'text-[#6B758E] hover:text-[#161F38]'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Регистрация</span>
                </button>
              </div>

              {/* Feedback messages */}
              {errorMessage && (
                <div className="mb-2 p-2 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                  <span className="leading-tight">{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="mb-2 p-2 bg-[#EAF7CF] border border-[#D5ECA3] rounded-xl text-xs text-[#456512] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-[#5C8519]" />
                  <span className="leading-tight">{successMessage}</span>
                </div>
              )}

              {/* Form or 6-digit OTP verification */}
              {pendingConfirmEmail ? (
                <form onSubmit={handleVerifySignupOtp} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-extrabold text-[#161F38] block">
                      6-значный код из письма ({pendingConfirmEmail}):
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
                      className="w-full bg-[#FFFBF7] border-2 border-coralAccent/60 rounded-xl px-4 py-2.5 text-center text-xl font-black tracking-[0.4em] font-mono text-[#161F38] placeholder-[#9E9085]/50 focus:outline-none focus:border-coralAccent"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading || otpCode.length < 6}
                    className="w-full bg-coralAccent hover:bg-coralAccent-hover text-white font-black text-xs sm:text-sm py-2.5 rounded-full shadow-xs transition-[background-color,transform,box-shadow] duration-140 ease-out-emil flex items-center justify-center gap-2 active:scale-[0.97] disabled:opacity-60 cursor-pointer"
                  >
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                        <span>Проверяем код...</span>
                      </>
                    ) : (
                      <>
                        <span>Подтвердить код и войти</span>
                        <ArrowRight className="w-3.5 h-3.5" />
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
                    className="w-full text-[11px] font-bold text-[#6B758E] hover:text-[#161F38] py-1 transition-colors cursor-pointer"
                  >
                    ← Указать другой email
                  </button>
                </form>
              ) : (
              <form
                onSubmit={forgotMode ? handleForgotPassword : handleAuthSubmit}
                className="space-y-2"
              >
                {tab === 'register' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <label className="text-[11px] font-extrabold text-[#161F38] block">
                        {selectedRole === 'student' ? 'ФИО родителя:' : 'ФИО педагога:'}
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(sanitizeFioInput(e.target.value))}
                        placeholder="Иванов Иван Иванович"
                        className="w-full bg-[#FFFBF7] border border-[#F2E0CF] rounded-xl px-3 py-1.5 text-base sm:text-xs text-[#161F38] placeholder-[#9E9085] focus:outline-none focus:border-coralAccent"
                      />
                      <p className="text-[10px] text-[#9E9085]">Три слова: фамилия, имя, отчество</p>
                    </div>
                    {selectedRole === 'student' ? (
                      <div className="space-y-0.5">
                        <label className="text-[11px] font-extrabold text-[#161F38] block">
                          ФИО ученика:
                        </label>
                        <input
                          type="text"
                          required
                          value={childName}
                          onChange={(e) => setChildName(sanitizeFioInput(e.target.value))}
                          placeholder="Петрова Мария Сергеевна"
                          className="w-full bg-[#FFFBF7] border border-[#F2E0CF] rounded-xl px-3 py-1.5 text-base sm:text-xs text-[#161F38] placeholder-[#9E9085] focus:outline-none focus:border-coralAccent"
                        />
                        <p className="text-[10px] text-[#9E9085]">Три слова: фамилия, имя, отчество</p>
                      </div>
                    ) : (
                      <div className="hidden sm:block" aria-hidden />
                    )}
                  </div>
                )}

                {/* Email / Phone */}
                <div className="space-y-0.5">
                  <label className="text-[11px] font-extrabold text-[#161F38] block">
                    {tab === 'register' ? 'Email:' : 'Email или номер телефона:'}
                  </label>
                  <div className="relative">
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
                      className="w-full bg-[#FFFBF7] border border-[#F2E0CF] rounded-xl px-3 py-1.5 pl-8 text-base sm:text-xs text-[#161F38] placeholder-[#9E9085] focus:outline-none focus:border-coralAccent"
                    />
                    <Mail className="w-3.5 h-3.5 text-[#9E9085] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  </div>
                  {tab === 'register' && (
                    <p className="text-[10px] text-[#9E9085]">
                      Регистрация только по настоящему адресу почты — письма и восстановление пароля приходят на
                      email.
                    </p>
                  )}
                </div>

                {/* Password */}
                {!forgotMode && (
                <div className="space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-[11px] font-extrabold text-[#161F38] block">
                      Пароль:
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
                        className="text-[10px] sm:text-[11px] font-bold text-coralAccent hover:text-coralAccent-hover underline-offset-2 hover:underline shrink-0"
                      >
                        Забыли пароль?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#FFFBF7] border border-[#F2E0CF] rounded-xl px-3 py-1.5 pl-8 pr-8 text-base sm:text-xs text-[#161F38] placeholder-[#9E9085] focus:outline-none focus:border-coralAccent font-mono"
                    />
                    <Lock className="w-3.5 h-3.5 text-[#9E9085] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9E9085] hover:text-[#161F38] transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
                )}

                {forgotMode && tab === 'login' && (
                  <p className="text-[10px] text-[#6B758E] leading-snug">
                    Мы отправим письмо со ссылкой. Новый пароль можно будет задать только после перехода по
                    ссылке из письма — на отдельной защищённой странице. Повторная отправка — не чаще одного
                    раза в 5 минут на один адрес.
                    {resetEmailCooldownMs > 0 && (
                      <span className="block mt-1 font-bold text-[#161F38]">
                        Отправить снова через {formatCooldownRu(resetEmailCooldownMs)}
                      </span>
                    )}
                  </p>
                )}

                {forgotMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(false);
                      setErrorMessage('');
                    }}
                    className="text-[11px] font-bold text-[#6B758E] hover:text-[#161F38]"
                  >
                    ← Вернуться ко входу
                  </button>
                )}

                {/* Submit Button */}
                <div className="pt-1 space-y-2">
                  <button
                    type="submit"
                    disabled={loading || (forgotMode && resetEmailCooldownMs > 0)}
                    className="w-full bg-coralAccent hover:bg-coralAccent-hover text-white font-black text-xs sm:text-sm py-2.5 rounded-full shadow-xs transition-[background-color,transform,box-shadow] duration-140 ease-out-emil flex items-center justify-center gap-2 active:scale-[0.97] disabled:opacity-85 cursor-pointer disabled:cursor-not-allowed"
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
                          <span>Отправить ссылку на почту</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )
                    ) : (
                      <>
                        <span>
                          {tab === 'register'
                            ? `Зарегистрировать (${selectedRole === 'student' ? 'Ученик' : 'Педагог'})`
                            : 'Войти в личный кабинет'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  {tab === 'login' && !forgotMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode(true);
                        setErrorMessage('');
                        setSuccessMessage('');
                        setPassword('');
                      }}
                      className="w-full py-2.5 rounded-full border-2 border-[#F2DECE] bg-white hover:bg-[#FFF8F1] hover:border-coralAccent/50 text-[#161F38] font-black text-xs sm:text-sm transition-colors cursor-pointer"
                    >
                      Забыли пароль?
                    </button>
                  )}
                </div>
              </form>
              )}
            </div>
          </div>

          {/* Right Column: Registration Role Picker */}
          <div className="lg:col-span-5 bg-[#FFF8F1] p-4 sm:p-5 lg:p-6 border-t lg:border-t-0 lg:border-l border-[#F2DECE] flex flex-col justify-center space-y-3">
            
            {/* Header */}
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-[#5C8519] uppercase tracking-wider bg-[#EAF7CF] px-2 py-0.5 rounded-full border border-[#D5ECA3] flex items-center gap-1">
                  <Zap className="w-3 h-3 text-[#5C8519]" />
                  РЕГИСТРАЦИЯ
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-[#161F38] leading-snug">
                Кнопки регистрации
              </h3>
              <p className="text-[10px] sm:text-[11px] text-[#6B758E] leading-relaxed">
                Выберите роль для создания личного кабинета:
              </p>
            </div>

            {/* Quick Registration Buttons */}
            <div className="space-y-2">
              {/* Button 1: Student Registration */}
              <button
                type="button"
                onClick={() => handleSelectRegistrationRole('student')}
                className={`w-full group p-3 rounded-2xl border transition-[background-color,border-color,transform] duration-140 ease-out-emil active:scale-[0.98] flex items-center justify-between text-left cursor-pointer shadow-2xs ${
                  tab === 'register' && selectedRole === 'student'
                    ? 'bg-white border-coralAccent ring-2 ring-coralAccent/20'
                    : 'bg-white/80 hover:bg-white border-[#F2DECE] hover:border-coralAccent'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FFF2E6] text-coralAccent flex items-center justify-center font-bold shrink-0 group-hover:scale-105 transition-transform duration-140">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-[#161F38] flex items-center gap-1.5">
                      <span>Регистрация Ученика</span>
                      <span className="text-[9px] font-extrabold bg-[#EAF7CF] text-[#5C8519] px-1.5 py-0.2 rounded-full">
                        +1 урок
                      </span>
                    </div>
                    <div className="text-[10px] text-[#6B758E]">
                      Личный ID, расписание и домашние задания
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-coralAccent group-hover:translate-x-1 transition-transform duration-140" />
              </button>

              {/* Button 2: Teacher Registration */}
              <button
                type="button"
                onClick={() => handleSelectRegistrationRole('teacher')}
                className={`w-full group p-3 rounded-2xl border transition-[background-color,border-color,transform] duration-140 ease-out-emil active:scale-[0.98] flex items-center justify-between text-left cursor-pointer shadow-2xs ${
                  tab === 'register' && selectedRole === 'teacher'
                    ? 'bg-white border-[#2B6CB0] ring-2 ring-[#2B6CB0]/20'
                    : 'bg-white/80 hover:bg-white border-[#F2DECE] hover:border-[#2B6CB0]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#F0F7FF] text-[#2B6CB0] flex items-center justify-center font-bold shrink-0 group-hover:scale-105 transition-transform duration-140">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-[#161F38]">
                      Регистрация Педагога
                    </div>
                    <div className="text-[10px] text-[#6B758E]">
                      Кабинет репетитора, доска и старт видеоуроков
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#2B6CB0] group-hover:translate-x-1 transition-transform duration-140" />
              </button>
            </div>

          </div>

        </div>
      </div>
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
