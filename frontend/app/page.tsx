"use client";

import Link from "next/link";
import Reveal from "./components/Reveal";
import StatCounter from "./components/StatCounter";
import { useI18n, type TKey } from "@/lib/i18n";

const features: { titleKey: TKey; descKey: TKey; icon: string }[] = [
  {
    titleKey: "f1_title",
    descKey: "f1_desc",
    icon: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253",
  },
  {
    titleKey: "f2_title",
    descKey: "f2_desc",
    icon: "M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z",
  },
  {
    titleKey: "f3_title",
    descKey: "f3_desc",
    icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    titleKey: "f4_title",
    descKey: "f4_desc",
    icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
  },
  {
    titleKey: "f5_title",
    descKey: "f5_desc",
    icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  },
  {
    titleKey: "f6_title",
    descKey: "f6_desc",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  },
];

const steps: { step: string; titleKey: TKey; descKey: TKey; icon: string }[] = [
  {
    step: "01",
    titleKey: "step1_title",
    descKey: "step1_desc",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01",
  },
  {
    step: "02",
    titleKey: "step2_title",
    descKey: "step2_desc",
    icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z",
  },
  {
    step: "03",
    titleKey: "step3_title",
    descKey: "step3_desc",
    icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z",
  },
];

const subjects = [
  {
    name: "Mathématiques",
    color: "from-indigo-500 to-blue-500",
    chip: "bg-indigo-50 text-indigo-600",
    verbs: ["calculer", "déduire", "démontrer", "montrer"],
    icon: "M8.5 8.5l-3-3m3 3a2 2 0 11-3-3m3 3a2 2 0 01-3 3m0 0l-3 3m13.5-5.5l3-3m-3 3a2 2 0 013-3m-3 3a2 2 0 000 6m-3-3h.01M12 12h.01",
  },
  {
    name: "Physique-Chimie",
    color: "from-cyan-500 to-sky-500",
    chip: "bg-cyan-50 text-cyan-600",
    verbs: ["mesurer", "vérifier", "comparer", "convertir"],
    icon: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z",
  },
  {
    name: "SVT",
    color: "from-emerald-500 to-teal-500",
    chip: "bg-emerald-50 text-emerald-600",
    verbs: ["identifier", "observer", "expliquer", "classer"],
    icon: "M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12",
  },
];

export default function LandingPage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col min-h-screen bg-gradient-soft">
      {/* ================= HERO ================= */}
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-28">
        <div className="absolute inset-0 bg-hero-grid [mask-image:radial-gradient(ellipse_70%_60%_at_50%_30%,black,transparent)]" />
        <div className="absolute -top-48 -left-40 w-[560px] h-[560px] bg-indigo-500/20 rounded-full blur-3xl" />
        <div className="absolute top-10 -right-40 w-[520px] h-[520px] bg-cyan-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-[420px] h-[420px] bg-violet-400/10 rounded-full blur-3xl" />

        <div className="container relative mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            {/* Left column */}
            <div className="text-center lg:text-start">
              <Reveal>
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-indigo-100 text-indigo-700 text-sm font-semibold shadow-sm backdrop-blur mb-8">
                  <span className="w-2 h-2 rounded-full bg-gradient-premium animate-pulse-ring relative" />
                  {t("hero_badge")}
                </div>
              </Reveal>

              <Reveal delay={100}>
                <h1 className="text-4xl md:text-6xl font-outfit font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.1]">
                  {t("hero_title_1")}{" "}
                  <span className="text-gradient">{t("hero_title_fr")}</span>{" "}
                  {t("hero_title_2")}{" "}
                  <span className="text-gradient-cyan">{t("hero_title_sci")}</span>.
                </h1>
              </Reveal>

              <Reveal delay={200}>
                <p className="text-lg text-slate-600 mb-9 leading-relaxed max-w-xl mx-auto lg:mx-0">
                  {t("hero_desc")}
                </p>
              </Reveal>

              <Reveal delay={300}>
                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                  <Link
                    href="/test"
                    className="group w-full sm:w-auto px-8 py-4 bg-gradient-premium text-white rounded-full font-semibold text-lg shadow-lg shadow-indigo-500/25 hover:shadow-xl hover:shadow-indigo-500/40 transition-all hover:-translate-y-0.5 inline-flex items-center justify-center gap-2"
                  >
                    {t("hero_cta")}
                    <svg className="w-5 h-5 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Link>
                  <Link
                    href="#method"
                    className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-semibold text-lg hover:bg-slate-50 transition shadow-sm hover:shadow-md"
                  >
                    {t("hero_cta_secondary")}
                  </Link>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="mt-8 flex items-center justify-center lg:justify-start gap-3 text-sm text-slate-500">
                  <svg className="w-5 h-5 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {t("hero_note")}
                </div>
              </Reveal>
            </div>

            {/* Right column: product mock */}
            <Reveal delay={250} className="relative hidden lg:block">
              <div className="relative mx-auto max-w-md">
                {/* Test card */}
                <div className="relative bg-white rounded-3xl shadow-2xl shadow-indigo-500/10 border border-slate-100 p-6 animate-float z-10">
                  <div className="flex items-center justify-between mb-5">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      {t("hero_test_badge")}
                    </span>
                    <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                      {t("hero_q_label")} 1 / 3
                    </span>
                  </div>
                  <p className="font-outfit font-bold text-lg text-slate-900 mb-5">
                    {t("hero_q1")}
                  </p>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50">
                      <span className="w-5 h-5 rounded-full border-2 border-slate-300 shrink-0" />
                      <span className="text-sm text-slate-500">{t("hero_q1_opt1")}</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 rounded-xl border-2 border-indigo-500 bg-indigo-50">
                      <span className="w-5 h-5 rounded-full border-2 border-indigo-500 bg-white flex items-center justify-center shrink-0">
                        <svg className="w-3 h-3 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                      <span className="text-sm font-medium text-slate-900">
                        {t("hero_q1_opt2")}
                      </span>
                    </div>
                  </div>
                  <div className="mt-5 h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-1/3 bg-gradient-premium rounded-full" />
                  </div>
                </div>

                {/* Result card */}
                <div className="absolute -end-6 -bottom-10 w-64 bg-white rounded-3xl shadow-2xl shadow-cyan-500/15 border border-slate-100 p-5 animate-float-slow z-20">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{t("hero_result")}</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      {t("hero_excellent")}
                    </span>
                  </div>
                  <div className="flex items-end gap-1 mb-3">
                    <span className="text-4xl font-outfit font-extrabold text-gradient">100</span>
                    <span className="text-lg font-bold text-slate-400 mb-1">%</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-2">
                    <div className="h-full w-full bg-gradient-premium rounded-full" />
                  </div>
                  <p className="text-xs text-slate-500">
                    {t("hero_level")} <span className="font-semibold text-slate-900">TCS</span>
                  </p>
                </div>

                {/* Floating badges */}
                <div className="absolute -start-8 top-8 bg-white rounded-2xl shadow-xl shadow-indigo-500/10 border border-slate-100 px-4 py-3 flex items-center gap-3 animate-float-slow z-20">
                  <div className="w-9 h-9 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{t("hero_audio")}</p>
                    <p className="text-xs text-slate-500">{t("hero_audio_sub")}</p>
                  </div>
                </div>

                <div className="absolute -start-4 -bottom-16 bg-white rounded-2xl shadow-xl shadow-cyan-500/10 border border-slate-100 px-4 py-3 flex items-center gap-3 animate-float z-20">
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{t("hero_parents")}</p>
                    <p className="text-xs text-slate-500">{t("hero_parents_sub")}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="py-14 border-y border-slate-200/60 bg-white/60 backdrop-blur">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10">
            <StatCounter value={3} label={t("stat_subjects")} />
            <StatCounter value={6} label={t("stat_levels")} />
            <StatCounter value={100} suffix="%" label={t("stat_french")} />
          </div>
        </div>
      </section>

      {/* ================= METHOD ================= */}
      <section id="method" className="py-24">
        <div className="container mx-auto px-4">
          <Reveal className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-sm font-bold mb-5">
              {t("method_badge")}
            </span>
            <h2 className="text-3xl md:text-5xl font-outfit font-extrabold text-slate-900 mb-4">
              {t("method_title")}
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">{t("method_desc")}</p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-1/2 start-[16%] end-[16%] h-px bg-gradient-premium opacity-20" />
            {steps.map((step, i) => (
              <Reveal key={step.step} delay={i * 150}>
                <div className="relative text-center px-6 py-10 bg-white rounded-3xl border border-slate-100 shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1.5 transition-all">
                  <div className="relative mx-auto w-16 h-16 rounded-2xl bg-gradient-premium flex items-center justify-center shadow-lg shadow-indigo-500/25 mb-6 rotate-3 transition">
                    <span className="absolute inset-0 rounded-2xl bg-gradient-premium opacity-50 blur-md -z-10" />
                    <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d={step.icon} />
                    </svg>
                  </div>
                  <span className="inline-block text-xs font-bold text-white bg-slate-900 px-3 py-1 rounded-full mb-3">
                    {t("step_label")} {step.step}
                  </span>
                  <h3 className="text-xl font-bold text-slate-900 mb-3 font-outfit">{t(step.titleKey)}</h3>
                  <p className="text-slate-600 leading-relaxed">{t(step.descKey)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FEATURES ================= */}
      <section id="features" className="py-24 bg-white border-y border-slate-100">
        <div className="container mx-auto px-4">
          <Reveal className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-50 text-cyan-600 text-sm font-bold mb-5">
              {t("features_badge")}
            </span>
            <h2 className="text-3xl md:text-5xl font-outfit font-extrabold text-slate-900 mb-4">
              {t("features_title")}
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">{t("features_desc")}</p>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <Reveal key={feature.titleKey} delay={(i % 3) * 120}>
                <div className="group h-full p-8 rounded-3xl bg-slate-50 border border-slate-100 hover:bg-gradient-premium hover:border-transparent transition-all duration-300 hover:shadow-2xl hover:shadow-indigo-500/25 hover:-translate-y-1">
                  <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary mb-6 group-hover:bg-white/20 group-hover:text-white group-hover:scale-110 transition-all">
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d={feature.icon} />
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3 font-outfit group-hover:text-white transition-colors">
                    {t(feature.titleKey)}
                  </h3>
                  <p className="text-slate-600 leading-relaxed group-hover:text-white/90 transition-colors">
                    {t(feature.descKey)}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SUBJECTS ================= */}
      <section id="subjects" className="py-24">
        <div className="container mx-auto px-4">
          <Reveal className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-violet-50 text-violet-600 text-sm font-bold mb-5">
              {t("subjects_badge")}
            </span>
            <h2 className="text-3xl md:text-5xl font-outfit font-extrabold text-slate-900 mb-4">
              {t("subjects_title")}
            </h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">{t("subjects_desc")}</p>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-6">
            {subjects.map((subject, i) => (
              <Reveal key={subject.name} delay={i * 120}>
                <div className="group h-full rounded-3xl overflow-hidden border border-slate-100 bg-white shadow-lg shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all">
                  <div className={`h-2 bg-gradient-to-r ${subject.color}`} />
                  <div className="p-8">
                    <div className={`w-14 h-14 rounded-2xl bg-gradient-to-r ${subject.color} flex items-center justify-center shadow-lg mb-6 group-hover:scale-110 transition-transform`}>
                      <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d={subject.icon} />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-outfit font-bold text-slate-900 mb-4">{subject.name}</h3>
                    <p className="text-sm text-slate-500 mb-4">{t("subjects_verbs")}</p>
                    <div className="flex flex-wrap gap-2">
                      {subject.verbs.map((verb) => (
                        <span key={verb} className={`px-3 py-1.5 rounded-full text-sm font-semibold ${subject.chip}`}>
                          « {verb} »
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={200} className="text-center mt-12">
            <p className="text-slate-600 mb-6">{t("subjects_levels")}</p>
          </Reveal>
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="pb-24">
        <div className="container mx-auto px-4">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-premium px-8 py-16 md:px-16 text-center shadow-2xl shadow-indigo-500/30">
              <div className="absolute inset-0 bg-hero-grid opacity-10" />
              <div className="absolute -top-20 -right-20 w-72 h-72 bg-white/10 rounded-full blur-2xl" />
              <div className="absolute -bottom-24 -left-20 w-80 h-80 bg-white/10 rounded-full blur-2xl" />
              <div className="relative">
                <h2 className="text-3xl md:text-5xl font-outfit font-extrabold text-white mb-5 leading-tight">
                  {t("cta_title")}
                </h2>
                <p className="text-white/85 text-lg max-w-xl mx-auto mb-9">{t("cta_desc")}</p>
                <Link
                  href="/test"
                  className="inline-flex items-center gap-2 px-10 py-4 bg-white text-indigo-700 rounded-full font-bold text-lg shadow-xl hover:shadow-2xl hover:-translate-y-0.5 transition-all"
                >
                  {t("hero_cta")}
                  <svg className="w-5 h-5 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="bg-slate-950 text-slate-400 py-14">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-10 mb-10">
            <div className="md:col-span-2">
              <span className="text-2xl font-outfit font-bold text-white mb-4 block">
                Franco<span className="text-gradient">Science</span>
              </span>
              <p className="max-w-sm leading-relaxed">{t("footer_desc")}</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{t("footer_product")}</h4>
              <ul className="space-y-2.5">
                <li><Link href="/test" className="hover:text-white transition">{t("footer_test")}</Link></li>
                <li><Link href="#features" className="hover:text-white transition">{t("nav_features")}</Link></li>
                <li><Link href="#method" className="hover:text-white transition">{t("footer_method")}</Link></li>
                <li><Link href="/auth/login" className="hover:text-white transition">{t("login")}</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">{t("footer_legal")}</h4>
              <ul className="space-y-2.5">
                <li><Link href="#" className="hover:text-white transition">{t("footer_cgu")}</Link></li>
                <li><Link href="#" className="hover:text-white transition">{t("footer_privacy")}</Link></li>
                <li><Link href="#" className="hover:text-white transition">contact@francoscience.ma</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm text-slate-500">
            {t("footer_rights", { year: new Date().getFullYear() })}
          </div>
        </div>
      </footer>
    </div>
  );
}
