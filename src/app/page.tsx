'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import TrialLessonForm from '@/components/TrialLessonForm';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  GraduationCap,
  Heart,
  Phone,
  Smile,
  Star,
  TrendingUp,
  Trophy,
} from 'lucide-react';

export default function HomePage() {
  const [selectedSubject, setSelectedSubject] = useState<string>('Логопедия и развитие речи');
  const [showAllCourses, setShowAllCourses] = useState(false);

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
      image: '/images/landing/course-math.png',
      cardBg: 'bg-[#FFF7EE] border-[#F4E3D2]',
    },
    {
      title: 'Чтение и речь',
      subjectValue: 'Чтение и грамота',
      age: 'от 4 лет',
      image: '/images/landing/course-logic.png',
      cardBg: 'bg-[#FFF1E5] border-[#F7D9C0]',
    },
    {
      title: 'Логика и мышление',
      subjectValue: 'Подготовка к школе',
      age: 'от 5 лет',
      image: '/images/landing/course-reading.png',
      cardBg: 'bg-[#EBF7EE] border-[#CFE8D6]',
    },
  ];

  const extraCourses = [
    {
      title: 'Логопедия и развитие речи',
      subjectValue: 'Логопедия и развитие речи',
      age: 'Дошкольники и 1–4 класс',
      cardBg: 'bg-[#FFF4E9] border-[#F4DFCB]',
    },
    {
      title: 'Английский для малышей',
      subjectValue: 'Английский для малышей',
      age: 'Игровой формат',
      cardBg: 'bg-[#F2F8E7] border-[#DCEAC2]',
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[#FFF7EE] text-[#1E2538]">
      {/* ─────────────────────────────────────────────────────────────
          MAIN CONTENT (max-w-[1240px])
          ───────────────────────────────────────────────────────────── */}
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
        {/* ═══════════════════════════════════════════════════════════
            1. HERO CARD + 4-PILL BENEFIT STRIP
            ═══════════════════════════════════════════════════════════ */}
        <section id="hero" className="scroll-mt-24 space-y-4">
          <div className="bg-[#FFF4E6] rounded-[32px] sm:rounded-[40px] border border-[#F2E0CF] shadow-[0_18px_45px_rgba(22,31,56,0.04)] relative overflow-hidden">
            {/* Desktop seamless right-side illustration */}
            <div className="hidden lg:block absolute inset-y-0 right-0 w-[64%] pointer-events-none select-none">
              <img
                src="/images/landing/hero-girl.png"
                alt="Ученица онлайн-центра АйДаУмничка за ноутбуком"
                className="w-full h-full object-cover object-right"
              />
              <div className="absolute inset-y-0 left-0 w-40 bg-gradient-to-r from-[#FFF4E6] to-transparent" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-center relative z-10">
              {/* Left: Expressive Headline + Subtitle + CTA */}
              <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 space-y-4 sm:space-y-5">
                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black text-[#1E2538] leading-[1.06] tracking-tight">
                  Онлайн-центр <br className="hidden sm:inline" />
                  «АйДаУмничка»
                </h1>

                <div className="flex items-center gap-3">
                  <p className="text-base sm:text-xl font-semibold text-[#4A5368] leading-snug">
                    Учиться с удовольствием —<br />
                    легко и интересно!
                  </p>
                  <svg viewBox="0 0 44 36" className="w-9 h-8 text-[#F47B2B] shrink-0" fill="none" aria-hidden="true">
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
                    className="min-h-[52px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-black text-sm sm:text-base px-8 py-3.5 rounded-full shadow-[0_10px_24px_rgba(244,123,43,0.3)] transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <span>Начать обучение</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Mobile / Tablet hero illustration */}
              <div className="lg:hidden px-4 pb-4">
                <div className="rounded-[24px] overflow-hidden border border-[#F2E0CF] bg-[#FFF4E6]">
                  <img
                    src="/images/landing/hero-girl.png"
                    alt="Ученица онлайн-центра АйДаУмничка за ноутбуком"
                    className="w-full h-auto object-cover object-right"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column White Pill Strip directly under Hero */}
          <div className="bg-white rounded-[24px] border border-[#F2E0CF] shadow-2xs p-3.5 sm:p-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {[
              { icon: Star, label: 'Эффективные методики', bg: 'bg-[#FFF5D6]', color: 'text-[#F4A62B]' },
              { icon: Heart, label: 'Поддержка педагогов', bg: 'bg-[#FFE8E4]', color: 'text-[#F06449]' },
              { icon: TrendingUp, label: 'Индивидуальный подход', bg: 'bg-[#EAF7CF]', color: 'text-[#5C8519]' },
              { icon: Smile, label: 'Удобный кабинет', bg: 'bg-[#FFF2E6]', color: 'text-[#F47B2B]' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3 px-2 py-1">
                  <div className={`w-10 h-10 rounded-full ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs sm:text-sm font-extrabold text-[#1E2538] leading-snug">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            2. MIDDLE ROW: "Наши курсы" (Left) + "Первое занятие бесплатно!" (Right)
            ═══════════════════════════════════════════════════════════ */}
        <section id="courses" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: Courses Card */}
          <div className="lg:col-span-8 bg-white rounded-[28px] p-5 sm:p-6 border border-[#F2E0CF] shadow-xs flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F0F4FA] text-[#1E2538] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#1E2538]">Наши курсы</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAllCourses((prev) => !prev)}
                className="text-xs font-extrabold text-[#F47B2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{showAllCourses ? 'Свернуть' : 'Все курсы'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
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
                      className="max-h-28 w-auto object-contain group-hover:scale-105 transition-transform duration-200 select-none"
                    />
                  </div>
                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-sm font-black text-[#1E2538] leading-snug">
                        {course.title}
                      </div>
                      <div className="text-xs text-[#6B758E] mt-0.5">{course.age}</div>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white border border-[#EAD8C5] text-[#1E2538] group-hover:bg-[#F47B2B] group-hover:text-white group-hover:border-[#F47B2B] flex items-center justify-center shrink-0 transition-colors">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {showAllCourses && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {extraCourses.map((course) => (
                  <button
                    key={course.title}
                    type="button"
                    onClick={() => handleSelectCourseAndScroll(course.subjectValue)}
                    className={`group rounded-[20px] border p-4 text-left flex items-center justify-between gap-3 transition-all hover:shadow-sm cursor-pointer ${course.cardBg}`}
                  >
                    <div>
                      <div className="text-sm font-black text-[#1E2538]">{course.title}</div>
                      <div className="text-xs text-[#6B758E] mt-0.5">{course.age}</div>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white border border-[#EAD8C5] text-[#1E2538] group-hover:bg-[#F47B2B] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Soft-Green "Первое занятие бесплатно!" Card with 3D Gift Illustration */}
          <div className="lg:col-span-4 bg-gradient-to-br from-[#EEF6D8] to-[#DCECC1] rounded-[28px] p-5 sm:p-6 border border-[#D0E4B2] shadow-xs flex flex-col justify-between relative overflow-hidden">
            <div className="space-y-2 relative z-10">
              <h2 className="text-xl sm:text-2xl font-black text-[#1E2538] leading-tight">
                Первое занятие <br />
                бесплатно!
              </h2>
              <p className="text-xs sm:text-sm text-[#4F5E42] leading-snug max-w-[220px]">
                Откройте мир знаний для вашего ребёнка
              </p>
            </div>

            <div className="pt-4 flex items-end justify-between gap-3 relative z-10">
              <button
                type="button"
                onClick={() => scrollToSection('trial-form')}
                className="min-h-[46px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-black text-sm px-6 py-2.5 rounded-full shadow-[0_8px_18px_rgba(244,123,43,0.28)] transition-all active:scale-95 inline-flex items-center gap-2 cursor-pointer shrink-0"
              >
                <span>Записаться</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="w-28 h-28 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center">
                <img
                  src="/images/landing/trial-gift.png"
                  alt="Подарок — бесплатное вводное занятие"
                  className="w-full h-full object-contain select-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            3. LOWER ROW: "Почему выбирают «АйДаУмничку»?" + Quote Card
            ═══════════════════════════════════════════════════════════ */}
        <section id="why-us" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: 4 Feature Cards using custom SVG icons */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center gap-2.5 px-1">
              <Trophy className="w-5 h-5 text-[#F4A62B] shrink-0" />
              <h2 className="text-lg sm:text-xl font-black text-[#1E2538]">
                Почему выбирают «АйДаУмничку»?
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white rounded-[22px] p-4 border border-[#F2E0CF] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <img src="/images/landing/icon-rocket.svg" alt="" className="w-11 h-11 object-contain" />
                <p className="text-xs font-extrabold text-[#1E2538] leading-snug">
                  Интересные уроки в игровой форме
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2E0CF] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <img src="/images/landing/icon-monitor.svg" alt="" className="w-11 h-11 object-contain" />
                <p className="text-xs font-extrabold text-[#1E2538] leading-snug">
                  Занятия онлайн без Zoom и VPN
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2E0CF] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <img src="/images/landing/icon-heart.svg" alt="" className="w-11 h-11 object-contain" />
                <p className="text-xs font-extrabold text-[#1E2538] leading-snug">
                  Забота о каждом ребёнке
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2E0CF] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF5D6] text-[#F4A62B] flex items-center justify-center shrink-0">
                  <Star className="w-6 h-6 fill-[#F4A62B]" />
                </div>
                <p className="text-xs font-extrabold text-[#1E2538] leading-snug">
                  Проверенные методики
                </p>
              </div>
            </div>
          </div>

          {/* Right: Warm Peach Card with Tutor Guidance */}
          <div className="lg:col-span-5 bg-[#FFEFE4] rounded-[28px] p-5 sm:p-6 border border-[#F7D9C3] shadow-xs flex items-center justify-between gap-4">
            <div className="space-y-2.5 min-w-0">
              <div className="text-4xl font-black text-[#F4A070] leading-none select-none">“</div>
              <p className="text-xs sm:text-sm font-bold text-[#1E2538] leading-relaxed">
                На вводном занятии педагог легко найдёт контакт с ребёнком и покажет, как интересно
                учиться онлайн!
              </p>
              <div className="text-[11px] font-semibold text-[#7D736A]">
                — Центр «АйДаУмничка», г. Тольятти
              </div>
            </div>

            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden relative border-4 border-white shadow-sm shrink-0 bg-white">
              <Image
                src="/images/tutor-intro-hd.jpg"
                alt="Педагог центра АйДаУмничка"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            4. BOTTOM PROMO BANNER ("Присоединяйтесь к «АйДаУмничке»!") with Owl Mascot
            ═══════════════════════════════════════════════════════════ */}
        <section className="bg-gradient-to-r from-[#FFF5EA] via-[#FFEBD8] to-[#FFF5EA] rounded-[32px] p-6 sm:p-8 border border-[#F2DEC9] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-[#FFE3C8]/50 pointer-events-none" />
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#E5F2CE]/50 pointer-events-none" />
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left relative z-10">
            <img
              src="/images/landing/mascot-book.png"
              alt="Совёнок АйДаУмничка с книгой"
              className="w-24 sm:w-28 h-auto object-contain shrink-0 select-none"
            />
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#1E2538] leading-tight">
                Присоединяйтесь к «АйДаУмничке»!
              </h2>
              <p className="text-sm font-semibold text-[#55607A]">
                Учиться легко. Расти с нами!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('trial-form')}
            className="relative z-10 min-h-[50px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-black text-sm sm:text-base px-8 py-3 rounded-full shadow-[0_8px_20px_rgba(244,123,43,0.28)] transition-all active:scale-95 inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Начать обучение</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            5. TRIAL LESSON LEAD FORM SECTION
            ═══════════════════════════════════════════════════════════ */}
        <section
          id="trial-form"
          className="scroll-mt-24 bg-white rounded-[32px] p-6 sm:p-9 border border-[#F2E0CF] shadow-[0_18px_45px_rgba(22,31,56,0.04)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-black text-[#5C8519] bg-[#EEF8D5] px-3 py-1 rounded-full border border-[#DFEFC0]">
                  <span>0 ₽ • Бесплатный вводный урок</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#1E2538] tracking-tight">
                  Запишитесь на вводный онлайн-урок
                </h2>
                <p className="text-xs sm:text-sm text-[#6B758E]">
                  Познакомим ребёнка с педагогом, проведём диагностику и составим персональный план занятий.
                </p>
              </div>

              <TrialLessonForm initialSubject={selectedSubject} />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#F2F8E7] rounded-[24px] p-5 border border-[#DCEAC2] flex items-center gap-4">
                <img
                  src="/images/teacher-empty-students.png"
                  alt="Ученики центра АйДаУмничка"
                  className="w-24 h-auto object-contain shrink-0 select-none"
                />
                <div className="space-y-1.5 text-xs text-[#4C5E40] font-bold">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#5C8519] shrink-0" />
                    <span>20 минут в игровой форме</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#5C8519] shrink-0" />
                    <span>Рекомендации родителям</span>
                  </div>
                </div>
              </div>

              <div className="bg-[#FFF8F1] rounded-[24px] p-5 border border-[#F2E2D0] space-y-2">
                <div className="text-xs font-extrabold text-[#F47B2B]">
                  Телефон центра «АйДаУмничка»
                </div>
                <a
                  href="tel:89954854667"
                  className="inline-flex items-center gap-2.5 text-base font-black text-[#1E2538] hover:text-[#F47B2B] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#5C8519] text-white flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <span>8 995 485 46 67</span>
                </a>
                <p className="text-[11px] text-[#6B758E]">г. Тольятти • Онлайн-занятия 1-на-1</p>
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
              <p className="text-xs font-bold text-[#1E2538]">
                © 2026 Центр подготовки к школе и развития детей «АйДаУмничка»
              </p>
              <p className="text-[11px] text-[#6B758E]">
                г. Тольятти • Индивидуальные онлайн-уроки с логопедом и педагогами
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#F47B2B] bg-white hover:bg-[#FFF8F1] border border-[#F2DECE] px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
          >
            <span>Наверх</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </footer>
      </div>
    </div>
  );
}
