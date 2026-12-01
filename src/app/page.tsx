'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import TrialLessonForm from '@/components/TrialLessonForm';
import {
  ArrowRight,
  ArrowUp,
  CheckCircle2,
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
      cardBg: 'bg-[#FFF6EC] border-[#F4E3D2]',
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
      cardBg: 'bg-[#F0F9E4] border-[#C8E98A]',
    },
  ];

  const extraCourses = [
    {
      title: 'Логопедия и развитие речи',
      subjectValue: 'Логопедия и развитие речи',
      age: 'Дошкольники и 1–4 класс',
      cardBg: 'bg-[#FFF6EC] border-[#F4DFCB]',
    },
    {
      title: 'Английский для малышей',
      subjectValue: 'Английский для малышей',
      age: 'Игровой формат',
      cardBg: 'bg-[#F0F9E4] border-[#C8E98A]',
    },
  ];

  return (
    <div className="w-full min-h-screen bg-[#FFF6EC] text-[#192541]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6 sm:space-y-8">
        {/* ═══════════════════════════════════════════════════════════
            2. ПЕРВЫЙ ЭКРАН (HERO) + 3. 4 ПЛАШКИ ПРЕИМУЩЕСТВ
            ═══════════════════════════════════════════════════════════ */}
        <section id="hero" className="scroll-mt-24 space-y-4">
          <div className="bg-gradient-to-br from-[#FFF9F2] via-[#FFF3E5] to-[#FFE8D2] rounded-[32px] sm:rounded-[40px] border border-[#F2DEC9] shadow-[0_18px_45px_rgba(25,37,65,0.05)] relative overflow-hidden">
            {/* CSS Decorative Circles & Soft Blobs */}
            <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-white/40 pointer-events-none" />
            <div className="absolute bottom-6 left-1/3 w-3 h-3 rounded-full bg-[#FF895C]/30 pointer-events-none" />
            <div className="absolute top-10 left-[44%] w-2.5 h-2.5 rounded-full bg-[#C8E98A]/70 pointer-events-none" />

            {/* Desktop seamless right-side illustration (girl with laptop & cat) */}
            <div className="hidden lg:block absolute inset-y-0 right-0 w-[62%] pointer-events-none select-none">
              <img
                src="/images/landing/hero-girl.png"
                alt="Ученица онлайн-центра АйДаУмничка с ноутбуком и котом"
                className="w-full h-full object-cover object-right"
              />
              <div className="absolute inset-y-0 left-0 w-44 bg-gradient-to-r from-[#FFF5EA] via-[#FFF5EA]/70 to-transparent" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 items-center relative z-10">
              {/* Left: Headline, Subtitle, Coral CTA */}
              <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 space-y-4 sm:space-y-5">
                <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-black text-[#192541] leading-[1.06] tracking-tight">
                  Онлайн-центр <br className="hidden sm:inline" />
                  «АйДаУмничка»
                </h1>

                <div className="flex items-center gap-3">
                  <p className="text-base sm:text-xl font-semibold text-[#192541]/80 leading-snug">
                    Учиться с удовольствием —<br />
                    легко и интересно!
                  </p>
                  <svg viewBox="0 0 44 36" className="w-9 h-8 text-[#FF895C] shrink-0" fill="none" aria-hidden="true">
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
                    className="min-h-[52px] bg-[#FF895C] hover:bg-[#F27445] text-white font-black text-sm sm:text-base px-8 py-3.5 rounded-full shadow-[0_10px_24px_rgba(255,137,92,0.35)] transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <span>Начать обучение</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Mobile / Tablet hero illustration */}
              <div className="lg:hidden px-4 pb-4">
                <div className="rounded-[24px] overflow-hidden border border-[#F2DEC9] bg-[#FFF4E6]">
                  <img
                    src="/images/landing/hero-girl.png"
                    alt="Ученица онлайн-центра АйДаУмничка с ноутбуком и котом"
                    className="w-full h-auto object-cover object-right"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Плашки преимуществ — 4 horizontal blocks */}
          <div className="bg-white rounded-[24px] border border-[#F2DEC9] shadow-[0_8px_24px_rgba(25,37,65,0.03)] p-3.5 sm:p-4 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#F4E6D8]">
            {[
              { icon: Star, label: 'Эффективные методики', bg: 'bg-[#FFF5D6]', color: 'text-[#F4A62B]' },
              { icon: Heart, label: 'Поддержка педагогов', bg: 'bg-[#FFE8E1]', color: 'text-[#FF895C]' },
              { icon: TrendingUp, label: 'Индивидуальный подход', bg: 'bg-[#EFF8DC]', color: 'text-[#6D9A24]' },
              { icon: Smile, label: 'Удобный кабинет', bg: 'bg-[#FFF0E5]', color: 'text-[#FF895C]' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="flex items-center gap-3 px-3 py-2">
                  <div className={`w-10 h-10 rounded-full ${item.bg} ${item.color} flex items-center justify-center shrink-0`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs sm:text-sm font-extrabold text-[#192541] leading-snug">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            4. НАШИ НАПРАВЛЕНИЯ + 5. БЕСПЛАТНОЕ ЗАНЯТИЕ (текст и кнопка поверх карточки)
            ═══════════════════════════════════════════════════════════ */}
        <section id="courses" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Left: 3–4 course cards with illustrations */}
          <div className="lg:col-span-8 bg-white rounded-[28px] p-5 sm:p-6 border border-[#F2DEC9] shadow-[0_10px_28px_rgba(25,37,65,0.04)] flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EEF2F9] text-[#192541] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h2 className="text-lg sm:text-xl font-black text-[#192541]">Наши курсы</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowAllCourses((prev) => !prev)}
                className="text-xs font-extrabold text-[#FF895C] hover:underline inline-flex items-center gap-1 cursor-pointer"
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
                      <div className="text-sm font-black text-[#192541] leading-snug">
                        {course.title}
                      </div>
                      <div className="text-xs text-[#192541]/60 mt-0.5">{course.age}</div>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white border border-[#EAD8C5] text-[#192541] group-hover:bg-[#FF895C] group-hover:text-white group-hover:border-[#FF895C] flex items-center justify-center shrink-0 transition-colors">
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
                      <div className="text-sm font-black text-[#192541]">{course.title}</div>
                      <div className="text-xs text-[#192541]/60 mt-0.5">{course.age}</div>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white border border-[#EAD8C5] text-[#192541] group-hover:bg-[#FF895C] group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 5. Бесплатное занятие — #C8E98A card with HTML text & CTA layered over CSS waves & gift */}
          <div className="lg:col-span-4 bg-gradient-to-br from-[#ECF7D4] via-[#DEF1BA] to-[#C8E98A] rounded-[28px] p-5 sm:p-6 border border-[#BEDF7C] shadow-[0_10px_28px_rgba(25,37,65,0.04)] flex flex-col justify-between relative overflow-hidden">
            {/* CSS Decorative Stars & Blobs */}
            <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/30 pointer-events-none" />
            <div className="absolute bottom-2 left-4 w-4 h-4 rounded-full bg-[#FF895C]/25 pointer-events-none" />
            <Sparkles className="w-5 h-5 text-[#FF895C] absolute top-5 right-5 opacity-80 pointer-events-none" />

            <div className="space-y-2 relative z-10">
              <h2 className="text-xl sm:text-2xl font-black text-[#192541] leading-tight">
                Первое занятие <br />
                бесплатно!
              </h2>
              <p className="text-xs sm:text-sm text-[#192541]/75 leading-snug max-w-[220px]">
                Откройте мир знаний для вашего ребёнка
              </p>
            </div>

            <div className="pt-4 flex items-end justify-between gap-2 relative z-10">
              <button
                type="button"
                onClick={() => scrollToSection('trial-form')}
                className="min-h-[48px] bg-[#FF895C] hover:bg-[#F27445] text-white font-black text-sm px-6 py-2.5 rounded-full shadow-[0_8px_18px_rgba(255,137,92,0.35)] transition-all active:scale-95 inline-flex items-center gap-2 cursor-pointer shrink-0"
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
            6. ПОЧЕМУ ВЫБИРАЮТ НАС (SVG-иконки!) + 8. ОТЗЫВЫ / ПОДХОД
            ═══════════════════════════════════════════════════════════ */}
        <section id="why-us" className="scroll-mt-24 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* 4 Cards with crisp SVG icons (Ракета, Монитор, Сердце, Шапочка) */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center gap-2.5 px-1">
              <Trophy className="w-5 h-5 text-[#F4A62B] shrink-0" />
              <h2 className="text-lg sm:text-xl font-black text-[#192541]">
                Почему выбирают «АйДаУмничку»?
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white rounded-[22px] p-4 border border-[#F2DEC9] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF6EC] flex items-center justify-center shrink-0">
                  <img src="/images/landing/icon-rocket.svg" alt="" className="w-9 h-9 object-contain" />
                </div>
                <p className="text-xs font-extrabold text-[#192541] leading-snug">
                  Игровой формат
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2DEC9] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <div className="w-12 h-12 rounded-2xl bg-[#F0F9E4] flex items-center justify-center shrink-0">
                  <img src="/images/landing/icon-monitor.svg" alt="" className="w-9 h-9 object-contain" />
                </div>
                <p className="text-xs font-extrabold text-[#192541] leading-snug">
                  Онлайн-занятия
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2DEC9] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <div className="w-12 h-12 rounded-2xl bg-[#FFF1E5] flex items-center justify-center shrink-0">
                  <img src="/images/landing/icon-heart.svg" alt="" className="w-9 h-9 object-contain" />
                </div>
                <p className="text-xs font-extrabold text-[#192541] leading-snug">
                  Индивидуальный подход
                </p>
              </div>

              <div className="bg-white rounded-[22px] p-4 border border-[#F2DEC9] shadow-2xs flex flex-col items-center text-center justify-center gap-2.5">
                <div className="w-12 h-12 rounded-2xl bg-[#EEF2F9] text-[#192541] flex items-center justify-center shrink-0">
                  <GraduationCap className="w-7 h-7" />
                </div>
                <p className="text-xs font-extrabold text-[#192541] leading-snug">
                  Опытные педагоги
                </p>
              </div>
            </div>
          </div>

          {/* Warm Peach Card: Methodologist / Tutor Quote */}
          <div className="lg:col-span-5 bg-[#FFEFE4] rounded-[28px] p-5 sm:p-6 border border-[#F7D9C3] shadow-xs flex items-center justify-between gap-4 relative overflow-hidden">
            <div className="space-y-2.5 min-w-0 relative z-10">
              <div className="text-4xl font-black text-[#FF895C]/60 leading-none select-none">“</div>
              <p className="text-xs sm:text-sm font-bold text-[#192541] leading-relaxed">
                На вводном занятии педагог легко найдёт контакт с ребёнком и покажет, как интересно
                учиться онлайн!
              </p>
              <div className="text-[11px] font-semibold text-[#192541]/65">
                — Центр «АйДаУмничка», г. Тольятти
              </div>
            </div>

            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden relative border-4 border-white shadow-sm shrink-0 bg-white z-10">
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
            7. КАК ПРОХОДЯТ ЗАНЯТИЯ (Три шага: заявка -> знакомство -> обучение)
            ═══════════════════════════════════════════════════════════ */}
        <section id="how-it-works" className="scroll-mt-24 bg-white rounded-[32px] p-6 sm:p-8 border border-[#F2DEC9] shadow-[0_10px_28px_rgba(25,37,65,0.04)] space-y-5">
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
                badge: 'bg-[#FF895C] text-white',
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
              <div
                key={step.num}
                className={`rounded-[24px] p-5 border space-y-2.5 ${step.bg}`}
              >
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
            8. БАННЕР «ПРИСОЕДИНЯЙТЕСЬ К «АЙДАУМНИЧКЕ»!» (с совёнком и CSS-волнами)
            ═══════════════════════════════════════════════════════════ */}
        <section className="bg-gradient-to-r from-[#FFF3E6] via-[#FFE7D0] to-[#FFF3E6] rounded-[32px] p-6 sm:p-8 border border-[#F2DEC9] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute -left-12 -bottom-12 w-56 h-56 rounded-full bg-white/45 pointer-events-none" />
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-[#C8E98A]/35 pointer-events-none" />
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left relative z-10">
            <img
              src="/images/landing/mascot-book.png"
              alt="Совёнок АйДаУмничка с книгой"
              className="w-24 sm:w-28 h-auto object-contain shrink-0 select-none"
            />
            <div className="space-y-1.5">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#192541] leading-tight">
                Присоединяйтесь к «АйДаУмничке»!
              </h2>
              <p className="text-sm font-semibold text-[#192541]/75">
                Учиться легко. Расти с нами!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => scrollToSection('trial-form')}
            className="relative z-10 min-h-[50px] bg-[#FF895C] hover:bg-[#F27445] text-white font-black text-sm sm:text-base px-8 py-3 rounded-full shadow-[0_8px_20px_rgba(255,137,92,0.35)] transition-all active:scale-95 inline-flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <span>Начать обучение</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            9. ФОРМА ЗАПИСИ (Имя, телефон, имя ребёнка, направление)
            ═══════════════════════════════════════════════════════════ */}
        <section
          id="trial-form"
          className="scroll-mt-24 bg-white rounded-[32px] p-6 sm:p-9 border border-[#F2DEC9] shadow-[0_18px_45px_rgba(25,37,65,0.04)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-black text-[#4C7311] bg-[#F0F9E4] px-3 py-1 rounded-full border border-[#C8E98A]">
                  <span>0 ₽ • Бесплатный вводный урок</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-[#192541] tracking-tight">
                  Запишитесь на вводный онлайн-урок
                </h2>
                <p className="text-xs sm:text-sm text-[#192541]/70">
                  Познакомим ребёнка с педагогом, проведём диагностику и составим персональный план занятий.
                </p>
              </div>

              <TrialLessonForm initialSubject={selectedSubject} />
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="bg-[#F0F9E4] rounded-[24px] p-5 border border-[#C8E98A] flex items-center gap-4">
                <img
                  src="/images/teacher-empty-students.png"
                  alt="Ученики центра АйДаУмничка"
                  className="w-24 h-auto object-contain shrink-0 select-none"
                />
                <div className="space-y-1.5 text-xs text-[#192541] font-bold">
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

              <div className="bg-[#FFF6EC] rounded-[24px] p-5 border border-[#F2DEC9] space-y-2">
                <div className="text-xs font-extrabold text-[#FF895C]">
                  Телефон центра «АйДаУмничка»
                </div>
                <a
                  href="tel:89954854667"
                  className="inline-flex items-center gap-2.5 text-base font-black text-[#192541] hover:text-[#FF895C] transition-colors"
                >
                  <span className="w-8 h-8 rounded-full bg-[#C8E98A] text-[#192541] flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <span>8 995 485 46 67</span>
                </a>
                <p className="text-[11px] text-[#192541]/65 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#FF895C] shrink-0" />
                  <span>г. Тольятти • Онлайн-занятия 1-на-1</span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══════════════════════════════════════════════════════════
            10. ПОДВАЛ САЙТА (Контакты, адрес, телефон, ссылки)
            ═══════════════════════════════════════════════════════════ */}
        <footer id="footer" className="scroll-mt-24 pt-6 border-t border-[#F2DEC9] flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="w-9 h-9 rounded-full overflow-hidden relative border border-[#F2DEC9] bg-white shrink-0">
              <Image
                src="/images/logo-official.jpg"
                alt="Логотип АйДаУмничка"
                fill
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
            <Link href="/login" className="text-[#192541]/75 hover:text-[#FF895C] transition-colors">
              Личный кабинет
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FF895C] bg-white hover:bg-[#FFF6EC] border border-[#F2DEC9] px-3.5 py-1.5 rounded-full transition-colors cursor-pointer"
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
