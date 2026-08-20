"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi, placementApi } from "@/lib/services";
import type {
  GradeLevel,
  PlacementSubjectBlock,
  PlacementTest,
  RegisterVisitorPayload,
  SubjectEvaluationResult,
} from "@/lib/services";
import type { AssessmentQuestion } from "@/lib/types";
import { useI18n, type TKey } from "@/lib/i18n";

type Step = "level" | "intro" | "test" | "result" | "register";

interface RegisterForm {
  parent_first_name: string;
  parent_last_name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  student_first_name: string;
  student_last_name: string;
  student_date_of_birth: string;
}

const EMPTY_FORM: RegisterForm = {
  parent_first_name: "",
  parent_last_name: "",
  email: "",
  phone: "",
  password: "",
  password_confirmation: "",
  student_first_name: "",
  student_last_name: "",
  student_date_of_birth: "",
};

const LEVEL_LABEL_KEYS: Record<string, TKey> = {
  level_1: "lvl_1",
  level_2: "lvl_2",
  level_3: "lvl_3",
};

interface FlatQuestion {
  assessmentId: number;
  subject: { code: string; name_fr: string; name_ar: string };
  question: AssessmentQuestion;
}

export default function TestPage() {
  const router = useRouter();
  const { t } = useI18n();

  const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>([]);
  const [loadingLevels, setLoadingLevels] = useState(true);
  const [levelError, setLevelError] = useState<string | null>(null);
  const [loadingTest, setLoadingTest] = useState(false);

  const [selectedLevel, setSelectedLevel] = useState<GradeLevel | null>(null);
  const [test, setTest] = useState<PlacementTest | null>(null);

  const [step, setStep] = useState<Step>("level");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submittedResults, setSubmittedResults] = useState<RegisterVisitorPayload["results"]>([]);
  const [results, setResults] = useState<SubjectEvaluationResult[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<RegisterForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    let cancelled = false;

    placementApi
      .getGradeLevels()
      .then((res) => {
        if (!cancelled) setGradeLevels(res.data);
      })
      .catch(() => {
        if (!cancelled) setLevelError(t("error_load"));
      })
      .finally(() => {
        if (!cancelled) setLoadingLevels(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const blocks: PlacementSubjectBlock[] = test?.assessments ?? [];

  const flatQuestions: FlatQuestion[] = useMemo(
    () =>
      blocks.flatMap((b) =>
        b.questions.map((question) => ({
          assessmentId: b.assessment_id,
          subject: b.subject,
          question,
        })),
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [test],
  );

  const current = flatQuestions[currentIndex];
  const progressPercent = flatQuestions.length
    ? Math.round(((currentIndex + 1) / flatQuestions.length) * 100)
    : 0;

  const totalQuestions = flatQuestions.length;
  const totalSubjects = blocks.length;

  const handleSelectOption = (questionId: number, optionId: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const startLevel = async (level: GradeLevel) => {
    if (loadingTest) return;
    setLoadingTest(true);
    setLevelError(null);
    try {
      const { data } = await placementApi.getTest(level.id);
      setTest(data);
      setSelectedLevel(level);
      setAnswers({});
      setCurrentIndex(0);
      setStep("intro");
    } catch {
      setLevelError(t("error_load"));
    } finally {
      setLoadingTest(false);
    }
  };

  const buildResultsPayload = (): RegisterVisitorPayload["results"] =>
    blocks.map((b) => ({
      assessment_id: b.assessment_id,
      answers: b.questions.reduce<Record<number, number>>((acc, q) => {
        if (answers[q.id] !== undefined) acc[q.id] = answers[q.id];
        return acc;
      }, {}),
      question_ids: b.questions.map((q) => q.id),
    }));

  const goNext = () => {
    if (!current) return;
    if (currentIndex < flatQuestions.length - 1) {
      setCurrentIndex((i) => i + 1);
      return;
    }
    submitTest();
  };

  const goBack = () => {
    if (currentIndex > 0) setCurrentIndex((i) => i - 1);
  };

  const submitTest = async () => {
    if (!test || submitting) return;
    setSubmitting(true);
    const payload = buildResultsPayload();
    try {
      const { data } = await placementApi.evaluate(test.grade_level.id, payload);
      setResults(data.results);
      setSubmittedResults(payload);
      setStep("result");
    } catch {
      setLevelError(t("error_submit"));
    } finally {
      setSubmitting(false);
    }
  };

  const updateForm = (field: keyof RegisterForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!form.parent_first_name.trim()) errors.parent_first_name = t("err_first_name");
    if (!form.email.trim() && !form.phone.trim()) {
      errors.email = t("err_contact");
      errors.phone = t("err_contact");
    }
    if (form.email.trim() && !/\S+@\S+\.\S+/.test(form.email)) {
      errors.email = t("err_email");
    }
    if (form.password.length < 8) errors.password = t("err_password_min");
    if (form.password !== form.password_confirmation) {
      errors.password_confirmation = t("err_password_mismatch");
    }
    if (!form.student_first_name.trim()) errors.student_first_name = t("err_student_name");

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!test || registering) return;
    setRegisterError(null);

    if (!validateForm()) return;

    setRegistering(true);
    try {
      await authApi.register({
        first_name: form.parent_first_name,
        last_name: form.parent_last_name || undefined,
        email: form.email || null,
        phone: form.phone || null,
        password: form.password,
        password_confirmation: form.password_confirmation,
        student_first_name: form.student_first_name,
        student_last_name: form.student_last_name || undefined,
        student_date_of_birth: form.student_date_of_birth || undefined,
        grade_level_id: test.grade_level.id,
        results: submittedResults,
      });
      router.push("/thank-you");
    } catch (err) {
      const error = err as { message?: string; details?: Record<string, string[]> };
      const firstDetail = error.details
        ? Object.values(error.details).flat()[0]
        : undefined;
      setRegisterError(firstDetail ?? error.message ?? t("err_generic"));
    } finally {
      setRegistering(false);
    }
  };

  if (loadingLevels) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 py-32">
        <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        <p className="text-slate-500 font-medium">{t("loading_test")}</p>
      </div>
    );
  }

  if (levelError && gradeLevels.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center py-24 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-10 text-center">
          <div className="mx-auto w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mb-6">
            <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{t("error_title")}</h1>
          <p className="text-slate-500 mb-8">{levelError ?? t("error_default")}</p>
          <Link
            href="/"
            className="inline-block bg-slate-900 text-white font-semibold px-6 py-3 rounded-xl hover:bg-slate-800 transition"
          >
            {t("back_home")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex-1 flex flex-col overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-blue-400/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] bg-sky-300/15 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4 max-w-3xl flex-1 flex flex-col justify-center py-12">
        {step === "level" && (
          <LevelStep
            levels={gradeLevels}
            loading={loadingTest}
            error={levelError}
            onSelect={startLevel}
          />
        )}

        {step === "intro" && test && selectedLevel && (
          <IntroStep
            level={selectedLevel}
            subjectCount={totalSubjects}
            questionCount={totalQuestions}
            onStart={() => setStep("test")}
          />
        )}

        {step === "test" && current && (
          <TestStep
            subject={current.subject}
            question={current.question}
            index={currentIndex}
            total={flatQuestions.length}
            progress={progressPercent}
            selected={answers[current.question.id]}
            onSelect={handleSelectOption}
            onBack={goBack}
            onNext={goNext}
            isLast={currentIndex === flatQuestions.length - 1}
            submitting={submitting}
          />
        )}

        {step === "result" && results.length > 0 && (
          <ResultStep
            results={results}
            levelName={selectedLevel?.name_fr ?? ""}
            onRegister={() => setStep("register")}
            onRetry={() => {
              setAnswers({});
              setCurrentIndex(0);
              setResults([]);
              setSubmittedResults([]);
              setTest(null);
              setSelectedLevel(null);
              setStep("level");
            }}
          />
        )}

        {step === "register" && results.length > 0 && (
          <RegisterStep
            form={form}
            errors={formErrors}
            results={results}
            onChange={updateForm}
            onSubmit={handleRegister}
            submitting={registering}
            error={registerError}
          />
        )}
      </div>
    </div>
  );
}

/* ── Steps ──────────────────────────────────────────────────────────── */

function LevelStep({
  levels,
  loading,
  error,
  onSelect,
}: {
  levels: GradeLevel[];
  loading: boolean;
  error: string | null;
  onSelect: (level: GradeLevel) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="bg-white rounded-3xl p-10 shadow-2xl shadow-slate-200/50 text-center border border-slate-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-50 to-transparent rounded-bl-full" />
      <div className="mx-auto w-20 h-20 bg-gradient-premium rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20 rotate-3">
        <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
      <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
        {t("level_badge")}
      </p>
      <h1 className="text-3xl font-outfit font-bold mb-3">{t("level_choose_title")}</h1>
      <p className="text-slate-600 mb-8 text-lg leading-relaxed">{t("level_choose_desc")}</p>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
        {levels.map((level) => (
          <button
            key={level.id}
            onClick={() => onSelect(level)}
            disabled={loading}
            className="group rounded-2xl border-2 border-slate-100 p-4 text-start hover:border-primary hover:bg-blue-50/50 transition disabled:opacity-60 disabled:cursor-wait"
          >
            <span className="block text-xs font-bold uppercase tracking-wide text-slate-400 mb-1">
              {level.code}
            </span>
            <span className="block font-bold text-slate-900 group-hover:text-primary transition">
              {level.name_fr}
            </span>
            <span className="block text-xs text-slate-400 mt-0.5" dir="rtl">
              {level.name_ar}
            </span>
            <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
              {t("choose_level")}
              <svg className="w-3.5 h-3.5 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function IntroStep({
  level,
  subjectCount,
  questionCount,
  onStart,
}: {
  level: GradeLevel;
  subjectCount: number;
  questionCount: number;
  onStart: () => void;
}) {
  const { t } = useI18n();
  return (
    <div className="bg-white rounded-3xl p-10 shadow-2xl shadow-slate-200/50 text-center border border-slate-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-50 to-transparent rounded-bl-full" />
      <div className="mx-auto w-20 h-20 bg-gradient-premium rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20 rotate-3">
        <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
      </div>
      <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
        {t("level_badge")} · {level.name_fr} ({level.code})
      </p>
      <h1 className="text-3xl font-outfit font-bold mb-3">{t("intro_title")}</h1>
      <p className="text-slate-600 mb-6 text-lg leading-relaxed">
        {t("intro_desc_1")} <strong>{t("intro_desc_strong")}</strong> {t("intro_desc_2")}
      </p>
      <div className="flex items-center justify-center gap-3 mb-8">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-600">
          <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
          </svg>
          {t("test_subjects_badge", { count: subjectCount })}
        </span>
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-600">
          <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {t("questions_badge", { count: questionCount })}
        </span>
      </div>
      <button
        onClick={onStart}
        className="px-10 py-4 bg-gradient-premium text-white rounded-full font-semibold text-lg hover:shadow-xl hover:shadow-blue-500/30 hover:-translate-y-0.5 transition-all transform shadow-lg shadow-blue-500/20"
      >
        {t("intro_cta")}
      </button>
    </div>
  );
}

function TestStep({
  subject,
  question,
  index,
  total,
  progress,
  selected,
  onSelect,
  onBack,
  onNext,
  isLast,
  submitting,
}: {
  subject: { code: string; name_fr: string; name_ar: string };
  question: AssessmentQuestion;
  index: number;
  total: number;
  progress: number;
  selected?: number;
  onSelect: (questionId: number, optionId: number) => void;
  onBack: () => void;
  onNext: () => void;
  isLast: boolean;
  submitting: boolean;
}) {
  const { t } = useI18n();
  const isTrueFalse = question.question_type === "true_false";

  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl shadow-slate-200/50 border border-slate-100">
      <div className="flex items-center justify-between mb-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
          <span className="w-1.5 h-1.5 rounded-full bg-primary" />
          {t("question_subject", { subject: subject.name_fr })}
        </span>
        <span className="text-sm font-semibold text-primary">{progress}%</span>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2 mb-8 overflow-hidden">
        <div
          className="h-2 rounded-full bg-gradient-premium transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">
        {t("question_label", { current: index + 1, total })}
      </p>

      <h2 className="text-2xl font-bold text-slate-900 mb-8 leading-relaxed">
        {question.prompt_fr}
      </h2>

      <div className="space-y-3">
        {isTrueFalse ? (
          <div className="grid grid-cols-2 gap-3">
            {question.options.map((option) => {
              const active = selected === option.id;
              const label = option.option_text_fr;
              return (
                <button
                  key={option.id}
                  onClick={() => onSelect(question.id, option.id)}
                  className={`p-4 rounded-2xl border-2 transition-all text-center ${
                    active
                      ? "border-primary bg-blue-50 shadow-sm"
                      : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span className="block text-2xl font-black mb-1">{label === "Vrai" ? "✓" : "✗"}</span>
                  <span className="text-lg font-semibold text-slate-700">{label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          question.options.map((option) => {
            const active = selected === option.id;
            return (
              <button
                key={option.id}
                onClick={() => onSelect(question.id, option.id)}
                className={`w-full text-start p-4 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                  active
                    ? "border-primary bg-blue-50 shadow-sm"
                    : "border-slate-100 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    active ? "border-primary bg-primary" : "border-slate-300"
                  }`}
                >
                  {active && <span className="w-2 h-2 rounded-full bg-white" />}
                </span>
                <span className="text-lg font-medium text-slate-700">{option.option_text_fr}</span>
              </button>
            );
          })
        )}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button
          onClick={onBack}
          disabled={index === 0}
          className="px-5 py-3 text-sm font-semibold text-slate-500 rounded-full disabled:opacity-40 hover:bg-slate-50 transition"
        >
          <span className="rtl:hidden">← </span>{t("prev")}<span className="rtl:inline hidden"> →</span>
        </button>
        <button
          disabled={!selected || submitting}
          onClick={onNext}
          className="px-8 py-3 bg-slate-900 text-white rounded-full font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 transition flex items-center gap-2"
        >
          {isLast ? (submitting ? t("computing") : t("finish")) : t("next")}
          {!submitting && (
            <svg className="w-4 h-4 rtl:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5-5 5M6 12h12" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

function ResultStep({
  results,
  levelName,
  onRegister,
  onRetry,
}: {
  results: SubjectEvaluationResult[];
  levelName: string;
  onRegister: () => void;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const average =
    results.length > 0
      ? Math.round(
          results.reduce((sum, r) => sum + r.score_percent, 0) / results.length,
        )
      : 0;

  return (
    <div className="bg-white rounded-3xl p-10 shadow-2xl shadow-slate-200/50 text-center border border-slate-100 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-40 bg-gradient-to-b from-blue-50 to-transparent -z-0" />
      <div className="relative">
        <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold mb-6">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
          {t("result_done")}
        </p>

        <h2 className="text-3xl font-outfit font-bold mb-2">{t("result_title_per_subject")}</h2>
        <p className="text-slate-500 mb-8">
          {t("result_sub")} · {levelName} · {t("result_per_desc")}
        </p>

        <div className="grid gap-4 mb-8">
          {results.map((r) => {
            const score = Math.round(r.score_percent);
            const level = r.result_level;
            return (
              <div
                key={r.assessment_id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-slate-50/60 p-5 text-start"
              >
                <div className="flex items-center gap-4">
                  <span className="w-12 h-12 rounded-xl bg-gradient-premium text-white flex items-center justify-center font-black text-lg">
                    {r.subject.name_fr.charAt(0)}
                  </span>
                  <div>
                    <p className="font-bold text-slate-900">{r.subject.name_fr}</p>
                    <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold mt-1">
                      {t("result_level", { label: t(LEVEL_LABEL_KEYS[level]) })}
                    </span>
                  </div>
                </div>
                <div className="text-end">
                  <span className="block text-3xl font-black text-gradient">{score}%</span>
                  <span className="text-xs text-slate-400">
                    {r.score_points} / {r.max_points} pt
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 mb-8">
          <p className="font-bold text-slate-900 mb-1">
            {t("register_score_per", { score: average })}
          </p>
          <p className="text-primary-dark font-medium text-sm">{t("result_save")}</p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onRegister}
            className="w-full sm:w-auto px-8 py-4 bg-gradient-premium text-white rounded-full font-semibold text-lg hover:shadow-xl hover:shadow-blue-500/30 transition shadow-lg"
          >
            {t("result_register_cta")}
          </button>
          <button
            onClick={onRetry}
            className="w-full sm:w-auto px-6 py-4 text-slate-500 font-medium rounded-full hover:bg-slate-50 transition"
          >
            {t("result_retry")}
          </button>
        </div>
      </div>
    </div>
  );
}

function RegisterStep({
  form,
  errors,
  results,
  onChange,
  onSubmit,
  submitting,
  error,
}: {
  form: RegisterForm;
  errors: Record<string, string>;
  results: SubjectEvaluationResult[];
  onChange: (field: keyof RegisterForm, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  submitting: boolean;
  error: string | null;
}) {
  const { t } = useI18n();
  const average =
    results.length > 0
      ? Math.round(
          results.reduce((sum, r) => sum + r.score_percent, 0) / results.length,
        )
      : 0;

  const inputClass = (hasError: boolean) =>
    `w-full px-4 py-3 rounded-xl border ${
      hasError ? "border-red-300 bg-red-50/50" : "border-slate-200"
    } focus:border-primary focus:ring-1 focus:ring-primary outline-none transition`;

  return (
    <div className="bg-white rounded-3xl p-8 shadow-2xl shadow-slate-200/50 border border-slate-100">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-outfit font-bold">{t("register_finalize")}</h2>
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">
          {t("register_score_per", { score: average })}
        </span>
      </div>
      <p className="text-slate-500 mb-8">{t("register_desc")}</p>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        <fieldset>
          <legend className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">1</span>
            {t("register_parent")}
          </legend>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("first_name")}</label>
              <input
                type="text"
                value={form.parent_first_name}
                onChange={(e) => onChange("parent_first_name", e.target.value)}
                className={inputClass(!!errors.parent_first_name)}
                placeholder="Karim"
              />
              {errors.parent_first_name && (
                <p className="text-xs text-red-500 mt-1">{errors.parent_first_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("last_name")}</label>
              <input
                type="text"
                value={form.parent_last_name}
                onChange={(e) => onChange("parent_last_name", e.target.value)}
                className={inputClass(false)}
                placeholder="Benali"
              />
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">2</span>
            {t("register_contact")}
          </legend>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("phone")}</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => onChange("phone", e.target.value)}
                className={inputClass(!!errors.phone)}
                placeholder="06 12 34 56 78"
              />
              {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("email")}</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => onChange("email", e.target.value)}
                className={inputClass(!!errors.email)}
                placeholder="karim@exemple.com"
              />
              {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("password")}</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => onChange("password", e.target.value)}
                className={inputClass(!!errors.password)}
                placeholder="••••••••"
              />
              {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("confirm")}</label>
              <input
                type="password"
                value={form.password_confirmation}
                onChange={(e) => onChange("password_confirmation", e.target.value)}
                className={inputClass(!!errors.password_confirmation)}
                placeholder="••••••••"
              />
              {errors.password_confirmation && (
                <p className="text-xs text-red-500 mt-1">{errors.password_confirmation}</p>
              )}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs flex items-center justify-center">3</span>
            {t("register_student")}
          </legend>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("first_name")}</label>
              <input
                type="text"
                value={form.student_first_name}
                onChange={(e) => onChange("student_first_name", e.target.value)}
                className={inputClass(!!errors.student_first_name)}
                placeholder="Yassine"
              />
              {errors.student_first_name && (
                <p className="text-xs text-red-500 mt-1">{errors.student_first_name}</p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("last_name")}</label>
              <input
                type="text"
                value={form.student_last_name}
                onChange={(e) => onChange("student_last_name", e.target.value)}
                className={inputClass(false)}
                placeholder="Benali"
              />
            </div>
          </div>
        </fieldset>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-4 bg-gradient-premium text-white rounded-2xl font-bold text-lg hover:shadow-xl hover:shadow-blue-500/30 transition shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {submitting ? t("submitting") : t("submit_register")}
        </button>

        <p className="text-center text-xs text-slate-400">{t("privacy")}</p>
      </form>
    </div>
  );
}