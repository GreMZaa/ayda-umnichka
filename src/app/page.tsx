'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import TrialLessonForm from '@/components/TrialLessonForm';
import {
  ArrowRight,
  ArrowUp,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Heart,
  Laptop,
  Menu,
  Phone,
  Rocket,
  Smile,
  Star,
  TrendingUp,
  Trophy,
  X,
} from 'lucide-react';

const NAV_LINKS = [
  { id: 'courses', label: 'Курсы' },
  { id: 'why-us', label: 'О центре' },
  { id: 'trial-form', label: 'Запись' },
];

export default function HomePage() {
  const [selectedSubject, setSelectedSubject] = useState<string>('Логопедия и развитие речи');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [showAllCourses, setShowAllCourses] = useState(false);

  const scrollToSection = (sectionId: string) => {
    setMobileNavOpen(false);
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
      cardBg: 'bg-[#FFF7EE] border-[#F4E3D2]',
      visual: (
        <div className="h-16 flex items-center justify-center gap-1 select-none" aria-hidden="true">
          <span className="text-3xl font-black text-[#82B366] -rotate-6">1</span>
          <span className="text-3xl font-black text-[#F4A62B] translate-y-1">2</span>
          <span className="text-3xl font-black text-[#4A90E2] rotate-6">3</span>
        </div>
      ),
    },
    {
      title: 'Чтение и речь',
      subjectValue: 'Чтение и грамота',
      age: 'от 4 лет',
      cardBg: 'bg-[#FFF1E5] border-[#F7D9C0]',
      visual: (
        <div className="h-16 flex items-center justify-center select-none" aria-hidden="true">
          <svg viewBox="0 0 80 56" className="w-16 h-12" fill="none">
            <path d="M8 14C20 10 32 12 40 18C48 12 60 10 72 14V46C60 42 48 44 40 50C32 44 20 42 8 46V14Z" fill="#FFFDF9" stroke="#F47B2B" strokeWidth="3" strokeLinejoin="round" />
            <path d="M40 18V50" stroke="#F47B2B" strokeWidth="2.5" />
            <path d="M16 22H32M16 30H30M48 22H64M50 30H64" stroke="#E5B992" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </div>
      ),
    },
    {
      title: 'Логика и мышление',
      subjectValue: 'Подготовка к школе',
      age: 'от 5 лет',
      cardBg: 'bg-[#EBF7EE] border-[#CFE8D6]',
      visual: (
        <div className="h-16 flex items-center justify-center select-none" aria-hidden="true">
          <img
            src="/images/puzzle-icon.png"
            alt="Пазл"
            className="w-14 h-14 object-contain"
          />
        </div>
      ),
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
          SUB-NAVIGATION BAR (anchors + quick CTA)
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
              className="inline-flex items-center gap-2 text-xs font-extrabold text-[#1E2538] py-1.5 px-2.5 rounded-xl bg-white border border-[#F2E0CF] cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              <span>Разделы</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('trial-form')}
              className="text-xs font-black bg-[#F47B2B] text-white px-3.5 py-1.5 rounded-full cursor-pointer"
            >
              Записаться • 0 ₽
            </button>
          </div>

          <div className="hidden md:flex items-center gap-3">
            <a
              href="tel:89954854667"
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1E2538] hover:text-[#F47B2B] transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#5C8519]" />
              <span>8 995 485 46 67</span>
            </a>
            <Link
              href="/login"
              className="text-xs font-extrabold text-[#1E2538] bg-white hover:bg-[#FFFBF7] border border-[#EAD8C5] px-4 py-1.5 rounded-full transition-colors"
            >
              Вход
            </Link>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#F2E0CF] bg-white px-4 py-3 space-y-1.5 shadow-sm">
            {NAV_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="w-full text-left px-3 py-2 rounded-xl text-xs font-extrabold text-[#1E2538] hover:bg-[#FFF7EE] transition-colors cursor-pointer"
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
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* ═══════════════════════════════════════════════════════════
            1. HERO CARD + 4-PILL BENEFIT STRIP (exact reference layout)
            ═══════════════════════════════════════════════════════════ */}
        <section id="hero" className="scroll-mt-32 space-y-4">
          <div className="bg-gradient-to-br from-[#FFF9F2] via-[#FFF4E8] to-[#FFEAD6] rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 lg:p-12 border border-[#F2E0CF] shadow-[0_18px_45px_rgba(22,31,56,0.04)] relative overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              {/* Left: Expressive Headline + Subtitle + CTA */}
              <div className="lg:col-span-6 space-y-4 sm:space-y-5">
                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black text-[#1E2538] leading-[1.06] tracking-tight">
                  Онлайн-центр <br className="hidden sm:inline" />
                  «АйДаУмничка»
                </h1>

                <div className="flex items-center gap-3">
                  <p className="text-base sm:text-xl font-semibold text-[#4A5368] leading-snug">
                    Учиться с удовольствием —<br />
                    легко и интересно!
                  </p>
                  {/* Cute coral heart doodle */}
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

              {/* Right: Girl at Laptop with Lightbulb & Sleeping Orange Cat Illustration */}
              <div className="lg:col-span-6 flex justify-center lg:justify-end">
                <div className="relative w-full max-w-[460px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 460 300"
                    className="w-full h-auto"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-label="Ученица с ноутбуком и котом"
                  >
                    {/* Soft backdrop blob */}
                    <ellipse cx="250" cy="170" rx="190" ry="110" fill="#FFE6CE" opacity="0.55" />
                    {/* Plant on right */}
                    <path d="M395 220C382 190 386 155 404 140C418 160 416 196 395 220Z" fill="#89B365" />
                    <path d="M405 220C410 190 426 165 442 158C446 180 430 208 405 220Z" fill="#A0C87D" />
                    {/* Lightbulb with sparkles */}
                    <circle cx="156" cy="52" r="24" fill="#FFF1B8" opacity="0.8" />
                    <path d="M156 34C146 34 139 41 139 50C139 56 143 60 147 64V70H165V64C169 60 173 56 173 50C173 41 166 34 156 34Z" fill="#FFD147" stroke="#5D4B3E" strokeWidth="2.5" />
                    <rect x="148" y="70" width="16" height="7" rx="2" fill="#8A95A8" />
                    <path d="M156 20V26M126 38L131 42M186 38L181 42M120 56H126M186 56H192" stroke="#F4A62B" strokeWidth="2.5" strokeLinecap="round" />

                    {/* Desk surface */}
                    <rect x="40" y="246" width="380" height="14" rx="7" fill="#F6D7BA" />

                    {/* Girl character */}
                    {/* Ponytail & hair */}
                    <circle cx="315" cy="92" r="26" fill="#7D4930" />
                    <circle cx="258" cy="108" r="46" fill="#7D4930" />
                    {/* Hoodie shoulders */}
                    <path d="M190 246C196 194 222 174 260 174C298 174 324 194 330 246H190Z" fill="#F48B36" />
                    {/* Face */}
                    <circle cx="255" cy="116" r="38" fill="#FAD2B4" />
                    {/* Bangs */}
                    <path d="M217 112C220 86 244 74 270 80C284 84 292 96 293 110C280 98 258 94 236 104C228 108 222 112 217 112Z" fill="#7D4930" />
                    {/* Eyes & rosy cheeks */}
                    <circle cx="240" cy="116" r="3.8" fill="#2D241E" />
                    <circle cx="268" cy="116" r="3.8" fill="#2D241E" />
                    <ellipse cx="231" cy="126" rx="6" ry="3.5" fill="#F49B82" opacity="0.65" />
                    <ellipse cx="277" cy="126" rx="6" ry="3.5" fill="#F49B82" opacity="0.65" />
                    <path d="M244 129C250 137 260 137 266 129" stroke="#C85D3B" strokeWidth="2.8" strokeLinecap="round" />
                    {/* Hands resting under chin */}
                    <circle cx="228" cy="158" r="11" fill="#FAD2B4" />
                    <circle cx="282" cy="158" r="11" fill="#FAD2B4" />

                    {/* Laptop */}
                    <polygon points="102,162 214,174 224,242 112,242" fill="#E3E7ED" stroke="#8A95A8" strokeWidth="2.5" strokeLinejoin="round" />
                    <circle cx="163" cy="204" r="13" fill="#FFF7EE" stroke="#F47B2B" strokeWidth="2" />
                    <path d="M158 204L162 208L169 200" stroke="#F47B2B" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    <rect x="112" y="238" width="142" height="10" rx="5" fill="#C9D0DC" />

                    {/* Sleeping Orange Cat */}
                    <ellipse cx="352" cy="222" rx="46" ry="26" fill="#F59B4C" />
                    <ellipse cx="354" cy="230" rx="30" ry="14" fill="#FFF7EE" />
                    <circle cx="338" cy="204" r="24" fill="#F59B4C" />
                    <polygon points="319,192 325,174 335,186" fill="#F59B4C" />
                    <polygon points="344,186 354,174 358,192" fill="#F59B4C" />
                    {/* Closed happy eyes */}
                    <path d="M326 204C329 207 333 207 335 204" stroke="#5D4B3E" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M342 204C345 207 349 207 351 204" stroke="#5D4B3E" strokeWidth="2.2" strokeLinecap="round" />
                    <path d="M336 211C338 214 341 214 343 211" stroke="#5D4B3E" strokeWidth="2" strokeLinecap="round" />
                  </svg>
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
                <div
                  key={item.label}
                  className="flex items-center gap-3 px-2 py-1"
                >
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
        <section id="courses" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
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
                  {course.visual}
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

          {/* Right: Soft-Green "Первое занятие бесплатно!" Card */}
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

            <div className="pt-5 flex items-end justify-between gap-3 relative z-10">
              <button
                type="button"
                onClick={() => scrollToSection('trial-form')}
                className="min-h-[46px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-black text-sm px-6 py-2.5 rounded-full shadow-[0_8px_18px_rgba(244,123,43,0.28)] transition-all active:scale-95 inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Записаться</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Cute Gift Box SVG */}
              <svg viewBox="0 0 80 80" className="w-20 h-20 shrink-0 select-none" fill="none" aria-hidden="true">
                <rect x="14" y="34" width="52" height="36" rx="8" fill="#F8B94B" />
                <rect x="10" y="24" width="60" height="14" rx="5" fill="#FECA57" />
                <rect x="35" y="24" width="10" height="46" fill="#F46A2B" />
                <path d="M40 24C32 14 22 16 24 23C25 26 33 25 40 24Z" fill="#F46A2B" />
                <path d="M40 24C48 14 58 16 56 23C55 26 47 25 40 24Z" fill="#F46A2B" />
              </svg>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            3. LOWER ROW: "Почему выбирают «АйДаУмничку»?" + Quote Card
            ═══════════════════════════════════════════════════════════ */}
        <section id="why-us" className="scroll-mt-32 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: 4 Feature Cards */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center gap-2.5 px-1">
              <Trophy className="w-5 h-5 text-[#F4A62B] shrink-0" />
              <h2 className="text-lg sm:text-xl font-black text-[#1E2538]">
                Почему выбирают «АйДаУмничку»?
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: Rocket, text: 'Интересные уроки в игровой форме', bg: 'bg-[#FFF2E6]', color: 'text-[#F47B2B]' },
                { icon: Laptop, text: 'Занятия онлайн без Zoom и VPN', bg: 'bg-[#EAF4FF]', color: 'text-[#2B6CB0]' },
                { icon: Heart, text: 'Забота о каждом ребёнке', bg: 'bg-[#FFEBE7]', color: 'text-[#F06449]' },
                { icon: Star, text: 'Проверенные методики', bg: 'bg-[#FFF5D6]', color: 'text-[#F4A62B]' },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.text}
                    className="bg-white rounded-[22px] p-4 border border-[#F2E0CF] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5"
                  >
                    <div className={`w-11 h-11 rounded-2xl ${card.bg} ${card.color} flex items-center justify-center shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-extrabold text-[#1E2538] leading-snug">
                      {card.text}
                    </p>
                  </div>
                );
              })}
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
            4. BOTTOM PROMO BANNER ("Присоединяйтесь к «АйДаУмничке»!")
            ═══════════════════════════════════════════════════════════ */}
        <section className="bg-gradient-to-r from-[#FFF5EA] via-[#FFEBD8] to-[#FFF5EA] rounded-[32px] p-6 sm:p-8 border border-[#F2DEC9] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-[26px] overflow-hidden relative bg-white border-2 border-white shadow-sm shrink-0">
              <Image
                src="/images/mascot-center-hd.jpg"
                alt="Маскот центра АйДаУмничка"
                fill
                className="object-contain p-1"
              />
            </div>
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
            className="min-h-[50px] bg-[#F47B2B] hover:bg-[#E46B1C] text-white font-black text-sm sm:text-base px-8 py-3 rounded-full shadow-[0_8px_20px_rgba(244,123,43,0.28)] transition-all active:scale-95 inline-flex items-center gap-2 shrink-0 cursor-pointer"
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
          className="scroll-mt-32 bg-white rounded-[32px] p-6 sm:p-9 border border-[#F2E0CF] shadow-[0_18px_45px_rgba(22,31,56,0.04)]"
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
