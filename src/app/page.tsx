'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import TrialLessonForm from '@/components/TrialLessonForm';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  Gift,
  GraduationCap,
  Heart,
  MapPin,
  Phone,
  Smile,
  Sparkles,
  Star,
  TrendingUp,
  Trophy,
} from 'lucide-react';

export default function HomePage() {
  const [selectedSubject, setSelectedSubject] = useState<string>('Логопедия и развитие речи');

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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

  const handleSelectCourseAndScroll = (subject: string) => {
    setSelectedSubject(subject);
    scrollToSection('trial-form');
  };

  const featuredCourses = [
    {
      title: 'Математика',
      subjectValue: 'Математика и логика',
      age: 'от 4 лет',
      image: '/images/landing/course-math.webp?v=2',
      cardBg: 'bg-[#FFF5EA] border-[#F4DFC9]',
    },
    {
      title: 'Чтение и речь',
      subjectValue: 'Чтение и грамота',
      age: 'от 4 лет',
      image: '/images/landing/course-logic.webp?v=2',
      cardBg: 'bg-[#FFF0E2] border-[#F6D6BA]',
    },
    {
      title: 'Логика и мышление',
      subjectValue: 'Подготовка к школе',
      age: 'от 5 лет',
      image: '/images/landing/course-reading.webp?v=2',
      cardBg: 'bg-[#ECF6EE] border-[#CFE8D5]',
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[#FFF6EC] text-[#192541]">
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 pt-3 pb-10 space-y-6">
        {/* ═══════════════════════════════════════════════════════════
            1. HERO CARD + 4-PILL BENEFIT STRIP (exact magazine match)
            ═══════════════════════════════════════════════════════════ */}
        <section id="hero" className="scroll-mt-24 space-y-4">
          <div className="bg-gradient-to-br from-[#FFF9F2] via-[#FFF4E8] to-[#FFE9D4] rounded-[34px] border border-[#F2DEC9] shadow-[0_18px_45px_rgba(25,37,65,0.04)] relative overflow-hidden flex flex-col lg:block lg:min-h-[390px]">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center relative z-10 lg:min-h-[390px]">
              {/* Left: Expressive Headline, Subtitle + Heart Swirl, Vibrant Orange CTA */}
              <div className="lg:col-span-6 px-6 py-8 sm:p-10 lg:pl-12 lg:pr-4 space-y-4 sm:space-y-5">
                <h1 className="text-3xl sm:text-5xl lg:text-[48px] font-black text-[#192541] leading-[1.06] tracking-tight">
                  Онлайн-центр <br />
                  «АйДаУмничка»
                </h1>

                <div className="flex items-center gap-3">
                  <p className="text-base sm:text-xl font-semibold text-[#192541]/80 leading-snug">
                    Учиться с удовольствием —<br />
                    легко и интересно!
                  </p>
                  <svg viewBox="0 0 44 36" className="w-9 h-8 text-[#FF7B2E] shrink-0" fill="none" aria-hidden="true">
                    <path
                      d="M12 28C4 22 4 10 12 8C17 7 20 11 21 15C22 10 27 6 32 8C39 10 38 22 28 28L20 33"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => scrollToSection('trial-form')}
                    className="min-h-[52px] bg-gradient-to-r from-[#FF8433] to-[#FF6C1A] hover:from-[#FF7521] hover:to-[#EF5D0B] text-white font-black text-sm sm:text-base px-8 py-3.5 rounded-full shadow-[0_10px_24px_rgba(255,116,33,0.34)] transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <span>Начать обучение</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>

            {/* Single responsive Hero girl+cat illustration (high priority LCP, zero double request) */}
            <div className="px-4 pb-5 lg:p-0 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[68%] lg:pointer-events-none select-none z-0">
              <div className="rounded-[24px] lg:rounded-none overflow-hidden border border-[#F2DEC9] lg:border-0 bg-[#FFF4E6] lg:bg-transparent h-full">
                <img
                  src="/images/landing/hero-girl.webp"
                  alt="Ученица онлайн-центра АйДаУмничка с ноутбуком и котом"
                  width={960}
                  height={536}
                  fetchPriority="high"
                  loading="eager"
                  decoding="async"
                  className="w-full h-auto lg:h-full object-cover object-right"
                />
              </div>
            </div>
          </div>

          {/* 4-Column Benefit Strip directly below Hero (solid vibrant icons matching Photo 2) */}
          <div className="bg-white rounded-[24px] border border-[#F2DEC9] shadow-[0_8px_24px_rgba(25,37,65,0.03)] px-4 py-3.5 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#F3E5D6]">
            <div className="flex items-center gap-3 px-3 py-1.5">
              <div className="w-10 h-10 rounded-full bg-[#FFF5D6] flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 text-[#FFB422] fill-[#FFB422]" />
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-[#192541] leading-snug">
                Эффективные методики
              </span>
            </div>

            <div className="flex items-center gap-3 px-3 py-1.5">
              <div className="w-10 h-10 rounded-full bg-[#FFE6DF] flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5 text-[#FF6F52] fill-[#FF6F52]" />
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-[#192541] leading-snug">
                Поддержка педагогов
              </span>
            </div>

            <div className="flex items-center gap-3 px-3 py-1.5">
              <div className="w-10 h-10 rounded-full bg-[#EAF7CF] flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5 text-[#679A1E]" strokeWidth={2.75} />
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-[#192541] leading-snug">
                Индивидуальный подход
              </span>
            </div>

            <div className="flex items-center gap-3 px-3 py-1.5">
              <div className="w-10 h-10 rounded-full bg-[#FFF0D4] flex items-center justify-center shrink-0">
                <Smile className="w-6 h-6 text-[#FFAA22]" />
              </div>
              <span className="text-xs sm:text-sm font-extrabold text-[#192541] leading-snug">
                Удобный кабинет
              </span>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            2. MIDDLE ROW: "Наши курсы" (Left 8 cols) + "Первое занятие бесплатно!" (Right 4 cols, vertical stack!)
            ═══════════════════════════════════════════════════════════ */}
        <section id="courses" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Classes Card ("Наши занятия") */}
          <div className="lg:col-span-8 bg-white rounded-[28px] p-5 sm:p-6 border border-[#F2DEC9] shadow-[0_10px_28px_rgba(25,37,65,0.04)] flex flex-col justify-between space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#EEF2F9] text-[#192541] flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <h2 className="text-lg sm:text-xl font-black text-[#192541]">Наши занятия</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {featuredCourses.map((course) => (
                <button
                  key={course.title}
                  type="button"
                  onClick={() => handleSelectCourseAndScroll(course.subjectValue)}
                  className={`group rounded-[22px] border p-4 text-left flex flex-col justify-between space-y-3 transition-all hover:shadow-md active:scale-[0.98] cursor-pointer ${course.cardBg}`}
                >
                  <div className="w-full h-32 flex items-center justify-center">
                    <img
                      src={course.image}
                      alt={course.title}
                      loading="lazy"
                      decoding="async"
                      className="max-h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-200 select-none"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-sm font-black text-[#192541] leading-snug">
                        {course.title}
                      </div>
                      <div className="text-xs text-[#192541]/60 mt-0.5">{course.age}</div>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white border border-[#EAD8C5] text-[#192541] group-hover:bg-[#FF782C] group-hover:text-white group-hover:border-[#FF782C] flex items-center justify-center shrink-0 transition-colors">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Soft-Green "Первое занятие бесплатно!" Vertical Card (matches Photo 2 1:1) */}
          <div className="lg:col-span-4 bg-gradient-to-b from-[#EDF6D6] via-[#E1EFC0] to-[#C8E98A] rounded-[28px] pt-6 px-6 pb-2 border border-[#BFE27D] shadow-[0_10px_28px_rgba(25,37,65,0.04)] flex flex-col justify-between items-center text-center relative overflow-hidden">
            {/* CSS rays & stars */}
            <Sparkles className="w-5 h-5 text-[#FF782C] absolute top-5 right-5 pointer-events-none" />
            <div className="w-3 h-3 rounded-full bg-[#FFAA22]/50 absolute bottom-20 left-5 pointer-events-none" />

            <div className="space-y-2 relative z-10 w-full">
              <h2 className="text-2xl font-black text-[#192541] leading-tight">
                Первое занятие <br />
                бесплатно!
              </h2>
              <p className="text-xs sm:text-sm text-[#192541]/75 leading-snug">
                Откройте мир знаний <br />
                для вашего ребёнка
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => scrollToSection('trial-form')}
                  className="w-full min-h-[48px] bg-gradient-to-r from-[#FF8433] to-[#FF6C1A] hover:from-[#FF7521] hover:to-[#EF5D0B] text-white font-black text-sm px-6 py-2.5 rounded-full shadow-[0_8px_18px_rgba(255,116,33,0.34)] transition-all active:scale-95 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Записаться</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Gift Box Centered at Bottom */}
            <div className="w-36 h-28 sm:w-40 sm:h-32 mt-2 flex items-end justify-center relative z-10">
              <img
                src="/images/landing/trial-gift.webp?v=2"
                alt="Подарок — бесплатное вводное занятие"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain select-none"
              />
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            3. LOWER ROW: "Почему выбирают «АйДаУмничку»?" (4 SVG cards) + Peach Quote Card
            ═══════════════════════════════════════════════════════════ */}
        <section id="why-us" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-7 space-y-3.5 flex flex-col justify-between">
            <div className="flex items-center gap-2.5 px-1">
              <Trophy className="w-5 h-5 text-[#FFB422] shrink-0" />
              <h2 className="text-lg sm:text-xl font-black text-[#192541]">
                Почему выбирают «АйДаУмничку»?
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
              <div className="bg-white rounded-[22px] p-4 border border-[#F2DEC9] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <img src="/images/landing/why-rocket.webp" alt="Игровой формат" width={48} height={48} loading="lazy" decoding="async" className="w-12 h-12 object-contain select-none" />
                <p className="text-xs font-extrabold text-[#192541] leading-snug">
                  Интересные уроки в игровой форме
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2DEC9] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <img src="/images/landing/why-monitor.webp" alt="Онлайн-занятия" width={48} height={48} loading="lazy" decoding="async" className="w-12 h-12 object-contain select-none" />
                <p className="text-xs font-extrabold text-[#192541] leading-snug">
                  Занятия онлайн из любой точки
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2DEC9] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <img src="/images/landing/why-heart.webp" alt="Забота о каждом ребёнке" width={48} height={48} loading="lazy" decoding="async" className="w-12 h-12 object-contain select-none" />
                <p className="text-xs font-extrabold text-[#192541] leading-snug">
                  Забота о каждом ребёнке
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2DEC9] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <img src="/images/landing/why-medal.webp" alt="Проверенные методики" width={48} height={48} loading="lazy" decoding="async" className="w-12 h-12 object-contain select-none" />
                <p className="text-xs font-extrabold text-[#192541] leading-snug">
                  Проверенные методики
                </p>
              </div>
            </div>
          </div>

          {/* Right: Warm Peach Card with Tutor Guidance */}
          <div className="lg:col-span-5 bg-[#FFEBD9] rounded-[28px] p-5 sm:p-6 border border-[#F6D5B8] shadow-xs flex items-center justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <div className="text-4xl font-black text-[#FF895C]/70 leading-none select-none">“</div>
              <p className="text-xs sm:text-sm font-bold text-[#192541] leading-relaxed">
                На вводном занятии педагог легко найдёт контакт с ребёнком и покажет, как интересно
                учиться онлайн!
              </p>
              <div className="text-[11px] font-semibold text-[#192541]/65">
                — Центр «АйДаУмничка», г. Тольятти
              </div>
            </div>

            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden relative border-4 border-white shadow-sm shrink-0 bg-white">
              <Image
                src="/images/tutor-intro-hd.webp"
                alt="Педагог центра АйДаУмничка"
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            4. OWL PROMO BANNER ("Присоединяйтесь к «АйДаУмничке»!" with wave SVG backdrop)
            ═══════════════════════════════════════════════════════════ */}
        <section className="bg-[#FFF2E4] rounded-[34px] px-6 py-5 sm:px-9 sm:py-6 border border-[#F2DEC9] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          {/* Soft organic wave background */}
          <svg
            viewBox="0 0 1100 180"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none select-none"
            aria-hidden="true"
          >
            <path d="M0 120C220 40 420 150 680 95C880 55 1000 110 1100 85V180H0V120Z" fill="#FFE6CE" opacity="0.65" />
            <path d="M0 145C280 95 540 165 820 120C960 98 1040 135 1100 120V180H0V145Z" fill="#FFDCBC" opacity="0.55" />
          </svg>

          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left relative z-10">
            <img
              src="/images/landing/mascot-book.webp"
              alt="Совёнок АйДаУмничка с книгой"
              loading="lazy"
              decoding="async"
              className="w-28 sm:w-32 h-auto object-contain shrink-0 select-none drop-shadow-sm"
            />
            <div className="space-y-1">
              <h2 className="text-xl sm:text-2xl lg:text-[28px] font-black text-[#192541] leading-tight">
                Присоединяйтесь <br className="hidden sm:inline" />к «АйДаУмничке»!
              </h2>
              <p className="text-sm font-semibold text-[#192541]/75">
                Учиться легко. Расти с нами!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('trial-form')}
            className="relative z-10 min-h-[52px] bg-gradient-to-r from-[#FF8433] to-[#FF6C1A] hover:from-[#FF7521] hover:to-[#EF5D0B] text-white font-black text-sm sm:text-base px-8 py-3.5 rounded-full shadow-[0_10px_24px_rgba(255,116,33,0.34)] transition-all active:scale-95 inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Начать обучение</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            5. HOW IT WORKS (Три шага: заявка -> знакомство -> обучение)
            ═══════════════════════════════════════════════════════════ */}
        <section id="how-it-works" className="scroll-mt-24 bg-white rounded-[30px] p-6 sm:p-8 border border-[#F2DEC9] shadow-[0_10px_28px_rgba(25,37,65,0.04)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="inline-block text-[11px] font-black uppercase tracking-wider text-[#5C8519] bg-[#F0F9E4] border border-[#C8E98A] px-3 py-1 rounded-full">
                Как проходят занятия
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#192541] mt-2">
                Три шага к уверенным знаниям
              </h2>
            </div>
            <span className="text-xs font-bold text-[#192541]/60">
              Без сложных настроек • Прямо в браузере
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                num: '01',
                title: 'Заявка',
                desc: 'Оставьте имя и телефон в форме ниже — мы свяжемся и подберём удобное время.',
                bg: 'bg-[#FFF6EC] border-[#F2DEC9]',
                badge: 'bg-[#FF782C] text-white',
              },
              {
                num: '02',
                title: 'Знакомство с педагогом',
                desc: 'На бесплатном 20-минутном уроке педагог мягко проведёт диагностику в игровой форме.',
                bg: 'bg-[#F0F9E4] border-[#C8E98A]',
                badge: 'bg-[#5C8519] text-white',
              },
              {
                num: '03',
                title: 'Обучение',
                desc: 'Регулярные занятия 1-на-1 с интерактивной доской, домашними заданиями и поддержкой.',
                bg: 'bg-[#FFF6EC] border-[#F2DEC9]',
                badge: 'bg-[#192541] text-white',
              },
            ].map((step) => (
              <div key={step.num} className={`rounded-[22px] p-5 border space-y-2.5 ${step.bg}`}>
                <div className={`w-9 h-9 rounded-xl font-black text-xs flex items-center justify-center ${step.badge}`}>
                  {step.num}
                </div>
                <h3 className="text-base font-black text-[#192541]">{step.title}</h3>
                <p className="text-xs text-[#192541]/75 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            6. TRIAL LESSON LEAD FORM SECTION
            ═══════════════════════════════════════════════════════════ */}
        <section
          id="trial-form"
          className="scroll-mt-24 relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#FFF9F2] via-[#FFF2E3] to-[#FFE7D0] p-6 sm:p-8 lg:p-10 border border-[#F3DFCA] shadow-[0_20px_50px_-15px_rgba(25,37,65,0.06)]"
        >
          {/* Decorative soft CSS background waves & glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 w-80 h-80 rounded-full bg-[#FFE2C2]/55 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-12 w-72 h-72 rounded-full bg-[#F7E8D4]/70 blur-2xl"
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-9 items-end">
            {/* Left Column: Badge + Heading + Form Card */}
            <div className="lg:col-span-7 space-y-5">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 text-xs sm:text-[13px] font-extrabold text-[#2B4E15] bg-[#E8F5C8] px-3.5 py-1.5 rounded-full border border-[#CBE29A] shadow-2xs">
                  <Gift className="w-4 h-4 text-[#4B8520] shrink-0" />
                  <span>0 ₽ • Бесплатный вводный урок</span>
                </div>

                <div className="relative inline-block">
                  <h2 className="text-[28px] sm:text-[36px] lg:text-[40px] font-black text-[#192541] leading-[1.08] tracking-tight">
                    Запишитесь на
                    <br />
                    вводный онлайн-урок!
                  </h2>
                  {/* Accent coral rays like reference */}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 40 36"
                    className="hidden sm:block absolute -top-3 -right-11 w-9 h-8 text-[#FFA974]"
                    fill="none"
                  >
                    <path d="M4 18L15 7" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                    <path d="M9 24L27 16" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                    <path d="M12 31L26 30" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
                  </svg>
                </div>

                <p className="text-sm sm:text-[15px] text-[#192541]/80 font-medium leading-relaxed max-w-xl">
                  Познакомимся с педагогом, определим уровень знаний
                  и подберём подходящую программу.
                </p>
              </div>

              <TrialLessonForm initialSubject={selectedSubject} />
            </div>

            {/* Right Column: Owl Mascot + Lime Feature Card + Phone Card */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              {/* Owl sitting right above the lime card */}
              <div className="relative flex flex-col items-center">
                <div className="relative z-10 -mb-6 sm:-mb-7 flex justify-center">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-8 bottom-3 top-6 rounded-full bg-white/55 blur-2xl"
                  />
                  <img
                    src="/images/landing/owl-glasses-books.webp"
                    alt="Умная сова в академической шапочке с книгами — талисман центра АйДаУмничка"
                    width={540}
                    height={533}
                    loading="lazy"
                    decoding="async"
                    className="relative w-56 sm:w-64 lg:w-[270px] h-auto object-contain select-none drop-shadow-[0_14px_24px_rgba(25,37,65,0.12)]"
                  />
                </div>

                {/* Lime Feature Card */}
                <div className="relative z-20 w-full bg-gradient-to-br from-[#F2FAD8] to-[#E6F5BC] rounded-[26px] p-5 sm:p-6 border border-[#CEE59A] shadow-[0_14px_30px_-12px_rgba(92,133,25,0.16)]">
                  <h3 className="text-xl sm:text-[22px] font-black text-[#192541] leading-tight mb-4">
                    Первое знакомство
                    <br />
                    с «АйДаУмничкой»
                  </h3>

                  <div className="grid grid-cols-2 gap-3 sm:gap-4 text-[#192541]">
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-5 h-5 text-[#192541] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs sm:text-[13px] font-black leading-tight">20 минут</div>
                        <div className="text-[11px] font-medium text-[#192541]/75 mt-0.5">в игровой форме</div>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5">
                      <Heart className="w-5 h-5 text-[#192541] shrink-0 mt-0.5" />
                      <div>
                        <div className="text-xs sm:text-[13px] font-black leading-tight">Рекомендации</div>
                        <div className="text-[11px] font-medium text-[#192541]/75 mt-0.5">родителям</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phone & City Card */}
              <div className="relative bg-[#FFF5E9]/95 rounded-[26px] p-5 sm:p-6 border border-[#F2DEC8] shadow-[0_12px_26px_-12px_rgba(25,37,65,0.08)] flex items-center gap-4">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 36 32"
                  className="pointer-events-none absolute top-3.5 right-4 w-7 h-6 text-[#FFCD6B]"
                  fill="none"
                >
                  <path d="M4 16L13 6" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M9 22L24 14" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                  <path d="M13 27L25 25" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
                </svg>

                <span className="w-12 h-12 rounded-full bg-[#FFE2C6] text-[#FF7B32] flex items-center justify-center shrink-0 shadow-2xs">
                  <Phone className="w-5 h-5 fill-[#FF7B32]/25" />
                </span>

                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#192541]/85">
                    Наш телефон
                  </div>
                  <a
                    href="tel:89954854667"
                    className="block text-xl sm:text-[23px] font-black text-[#192541] hover:text-[#FF782C] transition-colors tracking-tight mt-0.5"
                  >
                    8 995 485 46 67
                  </a>
                  <p className="text-xs font-semibold text-[#192541]/75 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#FF782C] shrink-0" />
                    <span>г. Тольятти</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            7. FOOTER
            ═══════════════════════════════════════════════════════════ */}
        <footer id="footer" className="scroll-mt-24 pt-6 border-t border-[#F2DEC9] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden relative border border-[#F2DEC9] bg-white shrink-0">
              <Image
                src="/images/logo-official.jpg"
                alt="Логотип АйДаУмничка"
                fill
                sizes="36px"
                className="object-contain"
              />
            </div>
            <div>
              <p className="text-xs font-bold text-[#192541]">
                © 2026 Центр подготовки к школе и развития детей «АйДаУмничка»
              </p>
              <p className="text-[11px] text-[#192541]/65">
                г. Тольятти • Тел.: 8 995 485 46 67
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-bold">
            <Link href="/login" className="text-[#192541]/75 hover:text-[#FF782C] transition-colors">
              Личный кабинет
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FF782C] bg-white hover:bg-[#FFF6EC] border border-[#F2DEC9] px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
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
