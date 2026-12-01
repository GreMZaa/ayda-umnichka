'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import FeatureOverviewCard from '@/components/FeatureOverviewCard';
import TrialLessonForm from '@/components/TrialLessonForm';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  Clock,
  GraduationCap,
  LayoutDashboard,
  Menu,
  MessageCircle,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  Video,
  X,
  Zap,
} from 'lucide-react';

const NAV_LINKS = [
  { id: 'benefits', label: 'Преимущества' },
  { id: 'courses', label: 'Направления' },
  { id: 'how-it-works', label: 'Как проходит урок' },
  { id: 'trial-form', label: 'Запись на урок' },
];

const COURSES = [
  {
    title: 'Логопедия и развитие речи',
    description:
      'Постановка и автоматизация звуков, развитие связной речи и внимания в игровой форме.',
    badge: 'Дошкольники и 1–4 класс',
    accentBg: 'bg-[#FFF2E6]',
    accentText: 'text-[#F47B2B]',
    icon: MessageCircle,
  },
  {
    title: 'Подготовка к школе',
    description:
      'Комплексное развитие памяти, логики, мелкой моторики и уверенности перед первым классом.',
    badge: '5–7 лет',
    accentBg: 'bg-[#EAF7CF]',
    accentText: 'text-[#5C8519]',
    icon: GraduationCap,
  },
  {
    title: 'Чтение и грамота',
    description:
      'Освоение слогового и беглого чтения, понимание прочитанного текста и основы грамотного письма.',
    badge: 'С нуля и для закрепления',
    accentBg: 'bg-[#FFF2E6]',
    accentText: 'text-[#F47B2B]',
    icon: BookOpen,
  },
  {
    title: 'Математика и логика',
    description:
      'Счёт, состав числа, решение логических задач и развитие математического мышления без зубрёжки.',
    badge: 'Дошкольники и начальная школа',
    accentBg: 'bg-[#EAF7CF]',
    accentText: 'text-[#5C8519]',
    icon: Sparkles,
  },
  {
    title: 'Английский для малышей',
    description:
      'Первые слова, разговорные фразы и восприятие речи на слух через игры и интерактивные задания.',
    badge: 'Игровой формат',
    accentBg: 'bg-[#FFF2E6]',
    accentText: 'text-[#F47B2B]',
    icon: Palette,
  },
];

const BENEFITS = [
  {
    title: 'Интерактивная доска',
    description: 'Ребёнок и педагог рисуют, пишут и выполняют задания вместе прямо на экране.',
    icon: Palette,
    iconBg: 'bg-[#FFF2E6] text-[#F47B2B]',
  },
  {
    title: 'Без Zoom и VPN',
    description: 'Видеоурок запускается в 1 клик прямо в браузере на компьютере, планшете или телефоне.',
    icon: Zap,
    iconBg: 'bg-[#EAF7CF] text-[#5C8519]',
  },
  {
    title: 'Личный кабинет и ДЗ',
    description: 'Расписание, баланс занятий, домашние задания и чат с педагогом в одном месте.',
    icon: LayoutDashboard,
    iconBg: 'bg-[#EAF7CF] text-[#5C8519]',
  },
  {
    title: 'Комфорт для родителей',
    description: 'Не нужно тратить время на дорогу — вы видите прогресс и рекомендации после каждого урока.',
    icon: ShieldCheck,
    iconBg: 'bg-[#FFF2E6] text-[#F47B2B]',
  },
];

export default function HomePage() {
  const [selectedSubject, setSelectedSubject] = useState<string>('Логопедия и развитие речи');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Preserve compatibility with Navbar slide navigation events
  useEffect(() => {
    const handleNavEvent = (e: CustomEvent) => {
      const targetIndex = e.detail;
      if (targetIndex === 1) {
        scrollToSection('trial-form');
      } else if (targetIndex === 0) {
        scrollToSection('hero');
      }
    };
    window.addEventListener('aida-navigate-slide', handleNavEvent as EventListener);
    return () => window.removeEventListener('aida-navigate-slide', handleNavEvent as EventListener);
  }, []);

  const handleSelectCourseAndScroll = (courseTitle: string) => {
    setSelectedSubject(courseTitle);
    scrollToSection('trial-form');
  };

  return (
    <div className="w-full min-h-screen bg-[#FFF7EE] text-[#161F38]">
      {/* ─────────────────────────────────────────────────────────────
          RESPONSIVE SECTION NAVIGATION BAR
          ───────────────────────────────────────────────────────────── */}
      <div className="w-full border-b border-[#F2E0CF]/80 bg-[#FFF7EE]/90 backdrop-blur-md sticky top-14 sm:top-16 z-30">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <nav aria-label="Разделы сайта" className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="text-xs font-extrabold text-[#55607A] hover:text-[#F47B2B] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex md:hidden items-center justify-between w-full">
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-expanded={mobileNavOpen}
              aria-label="Открыть меню разделов"
              className="inline-flex items-center gap-2 text-xs font-extrabold text-[#161F38] py-1.5 px-2.5 rounded-xl bg-white border border-[#F2E0CF] cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Разделы</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('trial-form')}
              className="text-xs font-black bg-[#F47B2B] text-white px-3.5 py-1.5 rounded-full cursor-pointer"
            >
              Пробный урок • 0 ₽
            </button>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <a
              href="tel:89954854667"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#161F38] hover:text-[#F47B2B] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#5C8519]" />
              <span>8 995 485 46 67</span>
            </a>
            <button
              type="button"
              onClick={() => scrollToSection('trial-form')}
              className="text-xs font-black bg-[#F47B2B] hover:bg-[#E46B1C] text-white px-4 py-1.5 rounded-full shadow-xs transition-colors cursor-pointer"
            >
              Записаться бесплатно
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#F2E0CF] bg-white px-4 py-3 space-y-1.5 shadow-sm">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-extrabold text-[#161F38] hover:bg-[#FFF7EE] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ─────────────────────────────────────────────────────────────
          MAIN CONTENT (max-w-[1240px])
          ───────────────────────────────────────────────────────────── */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-12 sm:space-y-16">
        {/* ═══════════════════════════════════════════════════════════
            1. HERO SECTION
            ═══════════════════════════════════════════════════════════ */}
        <section
          id="hero"
          className="scroll-mt-32 bg-white rounded-[32px] sm:rounded-[40px] p-6 sm:p-9 lg:p-12 border border-[#F2E0CF] shadow-[0_20px_50px_rgba(22,31,56,0.05)] relative overflow-hidden"
        >
          {/* Subtle Warm Ambient Glows */}
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-[radial-gradient(circle,_rgba(255,220,192,0.45)_0%,_transparent_70%)] pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-[radial-gradient(circle,_rgba(234,247,207,0.55)_0%,_transparent_70%)] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center relative z-10">
            {/* Left Column: Headline, Description, CTAs */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 bg-[#FFF4E9] border border-[#F7DFC9] px-3.5 py-1.5 rounded-full text-xs font-extrabold text-[#F47B2B]">
                <span className="w-2 h-2 rounded-full bg-[#F47B2B]" />
                <span>Онлайн-центр развития детей • г. Тольятти</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-black text-[#161F38] leading-[1.06] tracking-tight">
                Онлайн-уроки с репетитором,{' '}
                <span className="text-[#F47B2B]">где всё понятно</span> и удобно.
              </h1>

              <p className="text-sm sm:text-base text-[#5A657C] max-w-xl leading-relaxed">
                Индивидуальные занятия с логопедом и педагогами для дошкольников и школьников.
                Интерактивная доска, видео без задержек и комфорт для родителей.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToSection('trial-form')}
                  className="min-h-[52px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-black text-sm sm:text-base px-7 py-3.5 rounded-full shadow-[0_10px_24px_rgba(244,123,43,0.28)] transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>Записаться на бесплатный урок</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <Link
                  href="/login"
                  className="min-h-[52px] bg-[#FFF8F1] hover:bg-[#FFF0E2] border border-[#F2DECE] text-[#161F38] font-extrabold text-sm sm:text-base px-6 py-3.5 rounded-full transition-colors inline-flex items-center justify-center gap-2"
                >
                  <span>Войти в кабинет</span>
                </Link>
              </div>

              {/* Trust Strip */}
              <div className="flex flex-wrap items-center gap-3 pt-2 text-xs font-bold text-[#55607A]">
                <span className="inline-flex items-center gap-1.5 bg-[#EAF7CF] text-[#5C8519] border border-[#D5ECA3] px-3 py-1 rounded-full font-extrabold">
                  ★ 200+ учеников в Тольятти
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#F47B2B]" />
                  Вводный урок 20 минут — 0 ₽
                </span>
              </div>
            </div>

            {/* Right Column: Visual Showcase with Separate Brand Illustrations */}
            <div className="lg:col-span-5">
              <div className="bg-gradient-to-br from-[#FFF8F1] to-[#FFF1E4] rounded-[28px] p-5 sm:p-6 border border-[#F2E0CF] space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-24 h-28 sm:w-28 sm:h-32 rounded-[22px] overflow-hidden relative bg-white border-2 border-white shadow-xs shrink-0">
                    <Image
                      src="/images/mascot-center-hd.jpg"
                      alt="Центр развития детей АйДаУмничка"
                      fill
                      className="object-contain p-1"
                      priority
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex justify-center">
                    <img
                      src="/images/login-books-apple.png"
                      alt="Книги и обучение"
                      className="w-40 sm:w-44 h-auto object-contain select-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 bg-white border border-[#F2DECE] px-3.5 py-2.5 rounded-2xl shadow-2xs">
                    <Video className="w-4 h-4 text-[#F47B2B] shrink-0" />
                    <span className="text-xs font-extrabold text-[#161F38]">
                      Запуск видеоурока в 1 клик без Zoom и VPN
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white border border-[#F2DECE] px-3.5 py-2.5 rounded-2xl shadow-2xs">
                    <Palette className="w-4 h-4 text-[#5C8519] shrink-0" />
                    <span className="text-xs font-extrabold text-[#161F38]">
                      Совместная интерактивная доска для рисования
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white border border-[#F2DECE] px-3.5 py-2.5 rounded-2xl shadow-2xs">
                    <CheckCircle2 className="w-4 h-4 text-[#5C8519] shrink-0" />
                    <span className="text-xs font-extrabold text-[#161F38]">
                      Репетитор подбирается под характер ребёнка
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            2. PROMOTIONAL TRIAL BANNER + BENEFITS
            ═══════════════════════════════════════════════════════════ */}
        <section id="benefits" className="scroll-mt-32 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block text-[11px] font-black uppercase tracking-wider text-[#5C8519] bg-[#EAF7CF] border border-[#D5ECA3] px-3 py-1 rounded-full">
              Почему выбирают нас
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#161F38] tracking-tight">
              Удобно ребёнку, спокойно родителям
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <FeatureOverviewCard />
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BENEFITS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="bg-white rounded-[24px] p-5 border border-[#F2E0CF] shadow-2xs hover:shadow-sm transition-shadow flex flex-col justify-between space-y-3"
                  >
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${item.iconBg}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#161F38]">{item.title}</h3>
                      <p className="text-xs text-[#6B758E] mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            3. COURSE / DIRECTION CARDS
            ═══════════════════════════════════════════════════════════ */}
        <section id="courses" className="scroll-mt-32 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1.5">
              <span className="inline-block text-[11px] font-black uppercase tracking-wider text-[#F47B2B] bg-[#FFF2E6] border border-[#FCDDC7] px-3 py-1 rounded-full">
                Направления обучения
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#161F38] tracking-tight">
                Выберите программу для вашего ребёнка
              </h2>
            </div>
            <p className="text-xs text-[#6B758E] max-w-xs">
              Нажмите на направление — оно сразу подставится в форму записи на вводный урок.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {COURSES.map((course) => {
              const Icon = course.icon;
              return (
                <div
                  key={course.title}
                  className="bg-white rounded-[26px] p-5 sm:p-6 border border-[#F2E0CF] shadow-2xs hover:border-[#F47B2B]/60 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${course.accentBg} ${course.accentText}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-extrabold text-[#55607A] bg-[#FFF8F1] border border-[#F2DECE] px-2.5 py-0.5 rounded-full">
                        {course.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-black text-[#161F38] leading-snug">
                        {course.title}
                      </h3>
                      <p className="text-xs text-[#6B758E] mt-1.5 leading-relaxed">
                        {course.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectCourseAndScroll(course.title)}
                    className="w-full py-2.5 px-4 rounded-full bg-[#FFF8F1] hover:bg-[#F47B2B] text-[#161F38] hover:text-white border border-[#F2DECE] hover:border-[#F47B2B] text-xs font-black transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Записаться на вводный урок</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            4. HOW THE INTRODUCTORY LESSON WORKS
            ═══════════════════════════════════════════════════════════ */}
        <section
          id="how-it-works"
          className="scroll-mt-32 bg-white rounded-[32px] p-6 sm:p-8 lg:p-10 border border-[#F2E0CF] shadow-xs"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#FFF8F1] p-4 sm:p-5 rounded-[26px] border border-[#F2E2D0] flex items-center gap-4">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden relative border-2 border-white shadow-sm shrink-0 bg-white">
                  <Image
                    src="/images/tutor-intro-hd.jpg"
                    alt="Педагог центра АйДаУмничка"
                    fill
                    className="object-cover"
                  />
                </div>
                <p className="text-xs sm:text-sm text-[#161F38]/90 leading-relaxed font-semibold">
                  «На вводном занятии педагог легко найдёт контакт с ребёнком, определит текущий уровень
                  и покажет, как интересно учиться онлайн!»
                </p>
              </div>

              <div className="bg-[#F2F8E7] rounded-[24px] p-4 border border-[#DCEAC2] flex items-center gap-4">
                <img
                  src="/images/teacher-empty-students.png"
                  alt="Ученики центра АйДаУмничка"
                  className="w-24 h-auto object-contain shrink-0 select-none"
                />
                <div className="text-xs text-[#4C5E40] font-bold leading-relaxed">
                  Занятия проходят 1-на-1 с педагогом в спокойном и дружелюбном темпе.
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              <span className="inline-block text-[11px] font-black uppercase tracking-wider text-[#5C8519] bg-[#EAF7CF] border border-[#D5ECA3] px-3 py-1 rounded-full">
                Как проходит первый урок
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-[#161F38] tracking-tight">
                Три простых шага к уверенным знаниям
              </h2>

              <div className="space-y-3 pt-1">
                {[
                  {
                    step: '01',
                    title: '20 минут в дружелюбной игровой форме',
                    desc: 'Знакомимся с ребёнком без стресса и строгих тестов, чтобы он почувствовал интерес.',
                  },
                  {
                    step: '02',
                    title: 'Индивидуальная диагностика речи и навыков',
                    desc: 'Педагог мягко проверяет звукопроизношение, чтение, счёт или готовность к школе.',
                  },
                  {
                    step: '03',
                    title: 'Рекомендации логопеда-дефектолога родителям',
                    desc: 'После урока вы получаете понятную обратную связь и персональный трек обучения.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="p-4 rounded-2xl bg-[#FFFBF7] border border-[#F2E0CF] flex items-start gap-3.5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-[#F47B2B] text-white font-black text-xs flex items-center justify-center shrink-0">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-[#161F38]">{item.title}</h3>
                      <p className="text-xs text-[#6B758E] mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            5. TRIAL LESSON LEAD FORM SECTION
            ═══════════════════════════════════════════════════════════ */}
        <section
          id="trial-form"
          className="scroll-mt-32 bg-white rounded-[32px] sm:rounded-[40px] p-6 sm:p-9 lg:p-11 border border-[#F2E0CF] shadow-[0_20px_50px_rgba(22,31,56,0.05)] relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-72 h-72 bg-[radial-gradient(circle,_rgba(255,225,205,0.45)_0%,_transparent_70%)] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-black text-[#5C8519] bg-[#EEF8D5] px-3 py-1 rounded-full border border-[#DFEFC0]">
                  <span>0 ₽ • Бесплатный вводный урок</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#161F38] tracking-tight leading-snug">
                  Запишитесь на вводный онлайн-урок
                </h2>
                <p className="text-xs sm:text-sm text-[#6B758E] leading-relaxed">
                  Оставьте контакты — мы свяжемся с вами, подберём удобное время и откроем доступ в личный кабинет.
                </p>
              </div>

              <TrialLessonForm initialSubject={selectedSubject} />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#FFF8F1] rounded-[26px] p-5 border border-[#F2E2D0] space-y-3">
                <h3 className="text-sm font-black text-[#161F38]">
                  Что входит в бесплатный вводный урок:
                </h3>
                <ul className="space-y-2 text-xs text-[#55607A]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#5C8519] shrink-0" />
                    <span>Индивидуальная онлайн-встреча 20 минут</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#5C8519] shrink-0" />
                    <span>Знакомство с интерактивной доской</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#5C8519] shrink-0" />
                    <span>Диагностика и рекомендации родителям</span>
                  </li>
                </ul>
              </div>

              <div className="bg-[#F2F8E7] rounded-[26px] p-5 border border-[#DCEAC2] space-y-2">
                <div className="text-xs font-extrabold text-[#5C8519]">
                  Остались вопросы? Позвоните нам:
                </div>
                <a
                  href="tel:89954854667"
                  className="inline-flex items-center gap-2.5 text-base font-black text-[#161F38] hover:text-[#F47B2B] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#5C8519] text-white flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <span>8 995 485 46 67</span>
                </a>
                <p className="text-[11px] text-[#5C6B52]">
                  Центр «АйДаУмничка» • г. Тольятти
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            6. FOOTER
            ═══════════════════════════════════════════════════════════ */}
        <footer className="pt-6 border-t border-[#F2E0CF] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden relative border border-[#F2DECE] bg-white shrink-0">
              <Image
                src="/images/logo-official.jpg"
                alt="Логотип АйДаУмничка"
                fill
                className="object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-[#161F38]">
                © 2026 Центр подготовки к школе и развития детей «АйДаУмничка»
              </p>
              <p className="text-[11px] text-[#6B758E]">
                г. Тольятти • Индивидуальные онлайн-уроки с логопедом и педагогами
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="tel:89954854667"
              className="inline-flex items-center gap-2 bg-white hover:bg-[#FFF8F1] border border-[#F2DECE] px-3.5 py-1.5 rounded-full text-xs font-black text-[#161F38] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#5C8519]" />
              <span>8 995 485 46 67</span>
            </a>

            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F47B2B] bg-white hover:bg-[#FFF8F1] border border-[#F2DECE] px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
            >
              <span>Наверх</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
