/* eslint-disable react/no-unescaped-entities */
"use client";

import { useEffect, useRef, useState } from "react";
import { useConfirm } from "@/app/components/ConfirmModal";
import { API_BASE_URL } from "@/lib/api";
import {
  audioApi,
  catalogApi,
  learningItemApi,
  lessonApi,
  programApi,
  quizApi,
  weekApi,
  type AudioAsset,
  type GradeLevel,
  type LearningItem,
  type Lesson,
  type LessonQuiz,
  type Program,
  type ProgramWeek,
  type QuizQuestion,
  type Subject,
} from "@/lib/services";

function audioSrc(url?: string | null): string {
  if (!url) return "";
  return url.startsWith("http") ? url : `${API_BASE_URL}${url}`;
}

const inputClass =
  "w-full px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition text-sm";
const labelClass = "admin-form-label";
const MAX_COURSES_PER_WEEK = 7;

/* ───────────────────────── Audio uploader ───────────────────────── */
function AudioField({
  asset,
  onUploaded,
  onCleared,
}: {
  asset?: AudioAsset | null;
  onUploaded: (a: AudioAsset) => void;
  onCleared: () => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const asset = await audioApi.upload(file);
      onUploaded(asset);
    } catch (err) {
      const ex = err as { message?: string };
      setError(ex.message ?? "Échec de l'upload audio.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  if (asset?.url) {
    return (
      <div className="flex items-center gap-3">
        <audio controls src={audioSrc(asset.url)} className="h-9 flex-1" />
        <button
          type="button"
          onClick={onCleared}
          className="text-xs px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition shrink-0"
        >
          Retirer
        </button>
      </div>
    );
  }

  return (
    <div>
      <label className="inline-flex items-center gap-2 text-sm px-3 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition cursor-pointer">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
        {uploading ? "Envoi…" : "Importer un audio (mp3, m4a…)"}
        <input type="file" accept="audio/*" onChange={handleFile} className="hidden" disabled={uploading} />
      </label>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      <p className="text-xs text-slate-400 mt-1">Audio requis : prononciation du mot ou écoute de la phrase (FR-21/22).</p>
    </div>
  );
}

/* ───────────────────────── Learning items tab ───────────────────────── */
function LearningItemsTab({
  programId,
  weekId,
  lesson,
  onReload,
}: {
  programId: number;
  weekId: number;
  lesson: Lesson;
  onReload: () => void;
}) {
  const { confirm } = useConfirm();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<LearningItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [form, setForm] = useState({
    item_type: "word" as "word" | "sentence",
    french_text: "",
    arabic_translation: "",
    arabic_explanation: "",
    example_sentence_fr: "",
    example_sentence_ar: "",
    exercise_context_fr: "",
    exercise_context_ar: "",
    audio: null as AudioAsset | null,
  });

  const openCreate = () => {
    setEditing(null);
    setForm({
      item_type: "word",
      french_text: "",
      arabic_translation: "",
      arabic_explanation: "",
      example_sentence_fr: "",
      example_sentence_ar: "",
      exercise_context_fr: "",
      exercise_context_ar: "",
      audio: null,
    });
    setShowForm(true);
  };

  const openEdit = (item: LearningItem) => {
    setEditing(item);
    setForm({
      item_type: item.item_type,
      french_text: item.french_text,
      arabic_translation: item.arabic_translation,
      arabic_explanation: item.arabic_explanation ?? "",
      example_sentence_fr: item.example_sentence_fr ?? "",
      example_sentence_ar: item.example_sentence_ar ?? "",
      exercise_context_fr: item.exercise_context_fr ?? "",
      exercise_context_ar: item.exercise_context_ar ?? "",
      audio: item.audio ?? null,
    });
    setShowForm(true);
    // Scroll to form after state update
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = {
      item_type: form.item_type,
      french_text: form.french_text,
      arabic_translation: form.arabic_translation,
      arabic_explanation: form.arabic_explanation || undefined,
      example_sentence_fr: form.example_sentence_fr || undefined,
      example_sentence_ar: form.example_sentence_ar || undefined,
      exercise_context_fr: form.exercise_context_fr || undefined,
      exercise_context_ar: form.exercise_context_ar || undefined,
      audio_asset_id: form.audio?.id ?? null,
    };
    try {
      if (editing) {
        await learningItemApi.update(programId, weekId, lesson.id, editing.id, payload);
      } else {
        await learningItemApi.create(programId, weekId, lesson.id, payload);
      }
      setShowForm(false);
      onReload();
    } catch (err) {
      const ex = err as { message?: string };
      setError(ex.message ?? "Erreur lors de l'enregistrement de l'élément.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: LearningItem) => {
    const ok = await confirm(`Supprimer « ${item.french_text.slice(0, 60)} » ?`);
    if (!ok) return;
    try {
      await learningItemApi.destroy(programId, weekId, lesson.id, item.id);
      onReload();
    } catch (err) {
      const ex = err as { message?: string };
      setError(ex.message ?? "Erreur lors de la suppression.");
    }
  };

  const set = (patch: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...patch }));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="admin-card-title">Éléments d'apprentissage ({lesson.learning_items.length})</h3>
        <button onClick={openCreate} className="admin-btn">
          + Ajouter un élément
        </button>
      </div>

      {error && <div className="admin-alert">{error}</div>}

      {lesson.learning_items.length === 0 && (
        <p className="text-sm text-slate-400 bg-slate-50 border border-slate-100 rounded-xl p-4">
          Aucun élément. Ajoutez un mot ou une phrase avec traduction arabe et audio.
        </p>
      )}

      <div className="space-y-3">
        {lesson.learning_items.map((item, i) => (
          <div key={item.id} className="admin-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${item.item_type === "word" ? "bg-indigo-50 text-indigo-600" : "bg-cyan-50 text-cyan-600"}`}>
                    {item.item_type === "word" ? "Mot" : "Phrase"}
                  </span>
                  <span className="text-xs text-slate-400">#{i + 1}</span>
                  {item.audio && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                      </svg>
                      Audio
                    </span>
                  )}
                </div>
                <p className="font-semibold text-slate-900 mt-2">{item.french_text}</p>
                <p className="text-sm text-slate-500" dir="rtl">{item.arabic_translation}</p>
                {item.example_sentence_fr && (
                  <p className="text-xs text-slate-400 italic mt-1">« {item.example_sentence_fr} »</p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => openEdit(item)}
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition"
                >
                  Modifier
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  className="px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                >
                  Suppr.
                </button>
              </div>
            </div>
            {item.audio?.url && (
              <audio controls src={audioSrc(item.audio.url)} className="mt-3 h-9 w-full max-w-xs" />
            )}
          </div>
        ))}
      </div>

      {showForm && (
        <form ref={formRef} onSubmit={handleSubmit} className="admin-card p-5 space-y-4 border-2 border-primary/30">
          <h4 className="font-semibold text-slate-900">
            {editing ? "Modifier l'élément" : "Nouvel élément"}
          </h4>

          <div className="flex gap-3">
            {(["word", "sentence"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => set({ item_type: type })}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                  form.item_type === type
                    ? "bg-primary text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {type === "word" ? "Mot" : "Phrase"}
              </button>
            ))}
          </div>

          <div>
            <label className={labelClass}>Contenu en français *</label>
            <textarea
              value={form.french_text}
              onChange={(e) => set({ french_text: e.target.value })}
              className={`${inputClass} resize-none`}
              rows={2}
              placeholder={form.item_type === "word" ? "Ex : calculer" : "Ex : Démontrez que AB = CD."}
              required
            />
          </div>

          <div>
            <label className={labelClass}>Traduction arabe *</label>
            <input
              type="text"
              value={form.arabic_translation}
              onChange={(e) => set({ arabic_translation: e.target.value })}
              className={inputClass}
              dir="rtl"
              required
            />
          </div>

          <div>
            <label className={labelClass}>Explication en arabe</label>
            <textarea
              value={form.arabic_explanation}
              onChange={(e) => set({ arabic_explanation: e.target.value })}
              className={`${inputClass} resize-none`}
              rows={2}
              dir="rtl"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Exemple d'utilisation (FR)</label>
              <input
                type="text"
                value={form.example_sentence_fr}
                onChange={(e) => set({ example_sentence_fr: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Exemple d'utilisation (AR)</label>
              <input
                type="text"
                value={form.example_sentence_ar}
                onChange={(e) => set({ example_sentence_ar: e.target.value })}
                className={inputClass}
                dir="rtl"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Contexte d'exercice (FR)</label>
              <textarea
                value={form.exercise_context_fr}
                onChange={(e) => set({ exercise_context_fr: e.target.value })}
                className={`${inputClass} resize-none`}
                rows={2}
              />
            </div>
            <div>
              <label className={labelClass}>Contexte d'exercice (AR)</label>
              <textarea
                value={form.exercise_context_ar}
                onChange={(e) => set({ exercise_context_ar: e.target.value })}
                className={`${inputClass} resize-none`}
                rows={2}
                dir="rtl"
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Prononciation / écoute (audio)</label>
            <AudioField
              asset={form.audio}
              onUploaded={(a) => set({ audio: a })}
              onCleared={() => set({ audio: null })}
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition text-sm"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 bg-gradient-premium text-white rounded-xl font-semibold hover:opacity-90 transition text-sm disabled:opacity-60"
            >
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* ───────────────────────── Quiz tab ───────────────────────── */
const TYPE_LABELS: Record<string, string> = {
  single_choice: "QCM (choix unique)",
  true_false: "Vrai / Faux",
};

function QuizTab({
  programId,
  weekId,
  lesson,
  onReload,
}: {
  programId: number;
  weekId: number;
  lesson: Lesson;
  onReload: () => void;
}) {
  const { confirm } = useConfirm();
  const [showQuizForm, setShowQuizForm] = useState(false);
  const [quizTitle, setQuizTitle] = useState("");
  const [savingQuiz, setSavingQuiz] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeQuizId, setActiveQuizId] = useState<number | null>(null);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [savingQuestion, setSavingQuestion] = useState(false);

  const emptyQuestion = {
    question_type: "single_choice" as "single_choice" | "true_false",
    prompt_fr: "",
    prompt_ar: "",
    points: 1,
    options: [
      { option_text_fr: "", is_correct: true },
      { option_text_fr: "", is_correct: false },
      { option_text_fr: "", is_correct: false },
    ],
  };

  const [question, setQuestion] = useState(emptyQuestion);

  const addQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingQuiz(true);
    setError(null);
    try {
      const quiz = await quizApi.create(programId, weekId, lesson.id, { title_fr: quizTitle });
      setQuizTitle("");
      setShowQuizForm(false);
      setActiveQuizId(quiz.id);
      onReload();
    } catch (err) {
      const ex = err as { message?: string };
      setError(ex.message ?? "Erreur lors de la création du quiz.");
    } finally {
      setSavingQuiz(false);
    }
  };

  const deleteQuiz = async (quiz: LessonQuiz) => {
    const ok = await confirm(`Supprimer le quiz « ${quiz.title_fr} » ?`);
    if (!ok) return;
    try {
      await quizApi.destroy(programId, weekId, lesson.id, quiz.id);
      setActiveQuizId(null);
      onReload();
    } catch (err) {
      const ex = err as { message?: string };
      setError(ex.message ?? "Erreur lors de la suppression.");
    }
  };

  const openQuestionForm = (quizId: number) => {
    setActiveQuizId(quizId);
    setQuestion(emptyQuestion);
    setShowQuestionForm(true);
    // Scroll to the question form after state update
    setTimeout(() => {
      document
        .getElementById(`question-form-${quizId}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  };

  const setQuestionField = (patch: Partial<typeof question>) =>
    setQuestion((prev) => ({ ...prev, ...patch }));

  const setOption = (index: number, patch: Partial<{ option_text_fr: string; is_correct: boolean }>) =>
    setQuestion((prev) => ({
      ...prev,
      options: prev.options.map((opt, i) => (i === index ? { ...opt, ...patch } : opt)),
    }));

  const setTrueFalseType = () => {
    setQuestionField({
      question_type: "true_false",
      options: [
        { option_text_fr: "Vrai", is_correct: true },
        { option_text_fr: "Faux", is_correct: false },
      ],
    });
  };

  const setSingleChoiceType = () => {
    setQuestionField({
      question_type: "single_choice",
      options: [
        { option_text_fr: "", is_correct: true },
        { option_text_fr: "", is_correct: false },
        { option_text_fr: "", is_correct: false },
      ],
    });
  };

  const addOption = () =>
    setQuestion((prev) => ({
      ...prev,
      options: [...prev.options, { option_text_fr: "", is_correct: false }],
    }));

  const addQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuizId) return;
    setSavingQuestion(true);
    setError(null);
    const filledOptions = question.options.filter((o) => o.option_text_fr.trim());
    if (!question.prompt_fr.trim() || filledOptions.length < 2) {
      setError("Renseignez l'intitulé et au moins 2 options.");
      setSavingQuestion(false);
      return;
    }
    try {
      await quizApi.addQuestion(activeQuizId, {
        question_type: question.question_type,
        prompt_fr: question.prompt_fr,
        prompt_ar: question.prompt_ar || undefined,
        points: question.points,
        options: filledOptions,
      });
      setShowQuestionForm(false);
      onReload();
    } catch (err) {
      const ex = err as { message?: string };
      setError(ex.message ?? "Erreur lors de l'ajout de la question.");
    } finally {
      setSavingQuestion(false);
    }
  };

  const deleteQuestion = async (quiz: LessonQuiz, q: QuizQuestion) => {
    const ok = await confirm(`Supprimer la question « ${q.prompt_fr.slice(0, 60)}… » ?`);
    if (!ok) return;
    try {
      await quizApi.destroyQuestion(quiz.id, q.id);
      onReload();
    } catch (err) {
      const ex = err as { message?: string };
      setError(ex.message ?? "Erreur lors de la suppression.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="admin-card-title">Quiz de la leçon ({lesson.assessments.length})</h3>
        <button onClick={() => setShowQuizForm((v) => !v)} className="admin-btn">
          + Nouveau quiz
        </button>
      </div>

      {error && <div className="admin-alert">{error}</div>}

      {lesson.assessments.length === 0 && (
        <p className="text-sm text-slate-400 bg-slate-50 border border-slate-100 rounded-xl p-4">
          Aucun quiz. Créez un quiz pour vérifier la compréhension de la leçon.
        </p>
      )}

      {showQuizForm && (
        <form onSubmit={addQuiz} className="admin-card p-5 border-2 border-primary/30 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-50">
            <label className={labelClass}>Titre du quiz *</label>
            <input
              type="text"
              value={quizTitle}
              onChange={(e) => setQuizTitle(e.target.value)}
              className={inputClass}
              placeholder="Ex : Quiz — Calculer et mesurer"
              required
            />
          </div>
          <button
            type="submit"
            disabled={savingQuiz}
            className="px-5 py-2 bg-gradient-premium text-white rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-60"
          >
            {savingQuiz ? "Création…" : "Créer"}
          </button>
        </form>
      )}

      {lesson.assessments.map((quiz) => (
        <div key={quiz.id} className="admin-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-semibold text-slate-900">{quiz.title_fr}</h4>
              <p className="text-xs text-slate-400">
                {quiz.questions.length} question(s) · {quiz.questions.reduce((sum, q) => sum + Number(q.points), 0)} pt(s)
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => openQuestionForm(quiz.id)}
                className="px-3 py-1.5 text-xs font-semibold bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition"
              >
                + Question
              </button>
              <button
                onClick={() => deleteQuiz(quiz)}
                className="px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
              >
                Suppr.
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {quiz.questions.map((q, qi) => (
              <div key={q.id} className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-violet-50 text-violet-600">
                        {TYPE_LABELS[q.question_type] ?? q.question_type}
                      </span>
                      <span className="text-xs text-slate-400">Question {qi + 1} · {Number(q.points)} pt</span>
                    </div>
                    <p className="font-semibold text-slate-900 mt-2">{q.prompt_fr}</p>
                    {q.prompt_ar && <p className="text-sm text-slate-500" dir="rtl">{q.prompt_ar}</p>}
                  </div>
                  <button
                    onClick={() => deleteQuestion(quiz, q)}
                    className="text-red-500 hover:bg-red-50 rounded-lg p-1.5 transition shrink-0"
                    title="Supprimer la question"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {q.options.map((opt) => (
                    <span
                      key={opt.id}
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        opt.is_correct
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-white text-slate-500 border border-slate-200"
                      }`}
                    >
                      {opt.is_correct && "✓ "}
                      {opt.option_text_fr}
                    </span>
                  ))}
                </div>
              </div>
            ))}
            {quiz.questions.length === 0 && (
              <p className="text-xs text-slate-400">Aucune question pour l'instant.</p>
            )}
          </div>

          {activeQuizId === quiz.id && showQuestionForm && (
            <form id={`question-form-${quiz.id}`} onSubmit={addQuestion} className="mt-4 p-4 bg-white border border-primary/30 rounded-xl space-y-3">
              <h5 className="font-semibold text-slate-900 text-sm">Nouvelle question</h5>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={setSingleChoiceType}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    question.question_type === "single_choice"
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  QCM
                </button>
                <button
                  type="button"
                  onClick={setTrueFalseType}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                    question.question_type === "true_false"
                      ? "bg-primary text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  Vrai / Faux
                </button>
                <label className="ml-auto flex items-center gap-2 text-xs text-slate-600">
                  Points
                  <input
                    type="number"
                    min={0}
                    value={question.points}
                    onChange={(e) => setQuestionField({ points: Math.max(0, parseInt(e.target.value) || 0) })}
                    className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-sm"
                  />
                </label>
              </div>

              <div>
                <label className={labelClass}>Question (FR) *</label>
                <textarea
                  value={question.prompt_fr}
                  onChange={(e) => setQuestionField({ prompt_fr: e.target.value })}
                  className={`${inputClass} resize-none`}
                  rows={2}
                  required
                />
              </div>
              <div>
                <label className={labelClass}>Question (AR)</label>
                <input
                  type="text"
                  value={question.prompt_ar}
                  onChange={(e) => setQuestionField({ prompt_ar: e.target.value })}
                  className={inputClass}
                  dir="rtl"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className={labelClass}>Réponses</label>
                  {question.question_type === "single_choice" && (
                    <button
                      type="button"
                      onClick={addOption}
                      className="text-xs px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition"
                    >
                      + Option
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {question.options.map((opt, index) => (
                    <div key={index} className="flex gap-3 items-center">
                      <input
                        type="radio"
                        name="correct_option"
                        checked={opt.is_correct}
                        onChange={() =>
                          setQuestion((prev) => ({
                            ...prev,
                            options: prev.options.map((o, i) => ({ ...o, is_correct: i === index })),
                          }))
                        }
                        className="w-4 h-4 text-primary"
                        title="Bonne réponse"
                      />
                      <input
                        type="text"
                        value={opt.option_text_fr}
                        onChange={(e) => setOption(index, { option_text_fr: e.target.value })}
                        className={`${inputClass} ${opt.is_correct ? "border-emerald-300 bg-emerald-50" : ""}`}
                        placeholder={`Réponse ${index + 1}`}
                      />
                      {question.question_type === "single_choice" && question.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuestion((prev) => ({
                              ...prev,
                              options: prev.options.filter((_, i) => i !== index),
                            }))
                          }
                          className="shrink-0 text-slate-400 hover:text-red-500 p-1 transition"
                          title="Retirer"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowQuestionForm(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-semibold hover:bg-slate-200 transition text-sm"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingQuestion}
                  className="px-4 py-2 bg-gradient-premium text-white rounded-lg font-semibold hover:opacity-90 transition text-sm disabled:opacity-60"
                >
                  {savingQuestion ? "Ajout…" : "Ajouter la question"}
                </button>
              </div>
            </form>
          )}
        </div>
      ))}
    </div>
  );
}

/* ───────────────────────── Main wizard page ───────────────────────── */

const EMPTY_LEVEL_FORM = { code: "", name_fr: "", name_ar: "", sort_order: 1 };
const EMPTY_SUBJECT_FORM = { code: "", name_fr: "", name_ar: "", sort_order: 1 };
const EMPTY_WEEK_FORM = { week_number: 1, title_fr: "", title_ar: "", learning_objectives_fr: "", learning_objectives_ar: "" };
const EMPTY_LESSON_FORM = { lesson_number: 1, title_fr: "", title_ar: "", estimated_minutes: 15 };

export default function AdminProgramsPage() {
  const [levels, setLevels] = useState<GradeLevel[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [activeLevelId, setActiveLevelId] = useState<number | null>(null);
  const [activeSubjectId, setActiveSubjectId] = useState<number | null>(null);
  const [program, setProgram] = useState<Program | null>(null);
  const [programLoading, setProgramLoading] = useState(false);
  const [activeWeekId, setActiveWeekId] = useState<number | null>(null);
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);

  const [showLevelForm, setShowLevelForm] = useState(false);
  const [levelForm, setLevelForm] = useState(EMPTY_LEVEL_FORM);
  const [showSubjectForm, setShowSubjectForm] = useState(false);
  const [subjectForm, setSubjectForm] = useState(EMPTY_SUBJECT_FORM);
  const [showWeekForm, setShowWeekForm] = useState(false);
  const [weekForm, setWeekForm] = useState(EMPTY_WEEK_FORM);
  const [showLessonForm, setShowLessonForm] = useState(false);
  const [lessonForm, setLessonForm] = useState(EMPTY_LESSON_FORM);
  const [saving, setSaving] = useState(false);
  const [showFiche, setShowFiche] = useState(false);
  const { confirm } = useConfirm();

  useEffect(() => {
    let cancelled = false;
    catalogApi
      .get()
      .then((data) => {
        if (cancelled) return;
        setLevels(data.grade_levels);
        setSubjects(data.subjects);
        setPrograms(data.programs);
      })
      .catch((err: { message?: string }) => {
        if (!cancelled) setError(err.message ?? "Impossible de charger les programmes.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeLevel = levels.find((l) => l.id === activeLevelId) ?? null;
  const activeSubject = subjects.find((s) => s.id === activeSubjectId) ?? null;
  const levelPrograms = programs.filter((p) => p.grade_level_id === activeLevelId);
  const activeWeek = program?.weeks?.find((w) => w.id === activeWeekId) ?? null;
  const activeLesson = activeWeek?.lessons.find((l) => l.id === activeLessonId) ?? null;

  const goToLevels = () => {
    setActiveLevelId(null);
    setActiveSubjectId(null);
    setProgram(null);
    setActiveWeekId(null);
    setActiveLessonId(null);
  };

  const loadProgram = async (programId: number) => {
    setProgramLoading(true);
    setError(null);
    try {
      const data = await programApi.show(programId);
      setProgram(data);
      setPrograms((prev) =>
        prev.some((p) => p.id === data.id) ? prev : [...prev, data],
      );
      setActiveWeekId(null);
      setActiveLessonId(null);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Impossible de charger le programme.");
    } finally {
      setProgramLoading(false);
    }
  };

  const handleSelectLevel = (level: GradeLevel) => {
    setActiveLevelId(level.id);
    setActiveSubjectId(null);
    setProgram(null);
    setActiveWeekId(null);
    setActiveLessonId(null);
  };

  const handleSelectSubject = async (subject: Subject) => {
    if (!activeLevelId || !activeLevel) return;
    setActiveSubjectId(subject.id);
    let found = programs.find(
      (p) => p.grade_level_id === activeLevelId && p.subject_id === subject.id,
    );
    if (found) {
      await loadProgram(found.id);
    }
  };

  const refreshProgram = async () => {
    if (!program) return;
    try {
      const data = await programApi.show(program.id);
      setProgram(data);
      setPrograms((prev) => prev.map((p) => (p.id === data.id ? data : p)));
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur de rechargement.");
    }
  };

  const addLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await catalogApi.createGradeLevel(levelForm);
      setLevels((prev) => [...prev, res]);
      setLevelForm(EMPTY_LEVEL_FORM);
      setShowLevelForm(false);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de l'ajout du niveau.");
    } finally {
      setSaving(false);
    }
  };

  const addSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLevelId || !activeLevel) return;
    setSaving(true);
    setError(null);
    try {
      let subjectToUse = subjects.find(s => s.code.toUpperCase() === subjectForm.code.toUpperCase());
      
      if (!subjectToUse) {
        subjectToUse = await catalogApi.createSubject(subjectForm);
        setSubjects((prev) => [...prev, subjectToUse as Subject]);
      }

      if (subjectToUse) {
        const existingProgram = programs.find(
          (p) => p.grade_level_id === activeLevelId && p.subject_id === subjectToUse!.id
        );

        if (!existingProgram) {
          const createdProgram = await programApi.create({
            grade_level_id: activeLevelId,
            subject_id: subjectToUse.id,
            code: `${activeLevel.code}-${subjectToUse.code}`.toUpperCase(),
            name_fr: `Programme ${subjectToUse.name_fr} — ${activeLevel.code}`,
            name_ar: `برنامج ${subjectToUse.name_ar} — ${activeLevel.code}`,
            duration_weeks: 5,
          });
          setPrograms((prev) => [...prev, createdProgram]);
        }
      }

      setSubjectForm(EMPTY_SUBJECT_FORM);
      setShowSubjectForm(false);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de l'ajout de la matière.");
    } finally {
      setSaving(false);
    }
  };

  const addWeek = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!program) return;
    setSaving(true);
    setError(null);
    try {
      await weekApi.create(program.id, {
        week_number: parseInt(String(weekForm.week_number)) || 1,
        title_fr: weekForm.title_fr,
        title_ar: weekForm.title_ar,
        learning_objectives_fr: weekForm.learning_objectives_fr || undefined,
        learning_objectives_ar: weekForm.learning_objectives_ar || undefined,
      });
      setWeekForm({ ...EMPTY_WEEK_FORM, week_number: (parseInt(String(weekForm.week_number)) || 1) + 1 });
      setShowWeekForm(false);
      await refreshProgram();
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de la création de la semaine.");
    } finally {
      setSaving(false);
    }
  };

  const addLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!program || !activeWeek) return;
    setSaving(true);
    setError(null);
    try {
      const lesson = await lessonApi.create(program.id, activeWeek.id, {
        lesson_number: parseInt(String(lessonForm.lesson_number)) || 1,
        title_fr: lessonForm.title_fr,
        title_ar: lessonForm.title_ar,
        estimated_minutes: parseInt(String(lessonForm.estimated_minutes)) || undefined,
      });
      setLessonForm({ ...EMPTY_LESSON_FORM, lesson_number: (parseInt(String(lessonForm.lesson_number)) || 1) + 1 });
      setShowLessonForm(false);
      await refreshProgram();
      setActiveLessonId(lesson.id);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de la création du cours.");
    } finally {
      setSaving(false);
    }
  };

  const deleteWeek = async (week: ProgramWeek) => {
    if (!program) return;
    const ok = await confirm(`Supprimer la semaine « ${week.title_fr} » et tous ses cours ?`);
    if (!ok) return;
    try {
      await weekApi.destroy(program.id, week.id);
      setActiveWeekId(null);
      setActiveLessonId(null);
      await refreshProgram();
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de la suppression.");
    }
  };

  const deleteLesson = async (lesson: Lesson) => {
    if (!program || !activeWeek) return;
    const ok = await confirm(`Supprimer le cours « ${lesson.title_fr} » et son contenu ?`);
    if (!ok) return;
    try {
      await lessonApi.destroy(program.id, activeWeek.id, lesson.id);
      setActiveLessonId(null);
      await refreshProgram();
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de la suppression.");
    }
  };

  const deleteLevel = async (level: GradeLevel) => {
    const ok = await confirm(`Supprimer le niveau « ${level.code} · ${level.name_fr} » ? Tous ses programmes et cours seront également supprimés.`);
    if (!ok) return;
    try {
      await catalogApi.destroyGradeLevel(level.id);
      setLevels((prev) => prev.filter((l) => l.id !== level.id));
      if (activeLevelId === level.id) goToLevels();
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de la suppression du niveau.");
    }
  };

  const deleteSubject = async (subject: Subject) => {
    if (!activeLevelId || !activeLevel) return;
    const programForLevel = programs.find(
      (p) => p.grade_level_id === activeLevelId && p.subject_id === subject.id,
    );

    if (!programForLevel) {
      setError(`Aucun programme n'existe encore pour « ${subject.name_fr} » dans le niveau ${activeLevel.code}.`);
      setTimeout(() => setError(null), 3000);
      return;
    }

    const ok = await confirm(`Supprimer la matière « ${subject.name_fr} » pour le niveau ${activeLevel.code} ? Le programme et tous ses cours seront supprimés. Les autres niveaux ne sont pas affectés.`);
    if (!ok) return;
    try {
      await programApi.destroy(programForLevel.id);
      setPrograms((prev) => prev.filter((p) => p.id !== programForLevel.id));
      if (activeSubjectId === subject.id) {
        setActiveSubjectId(null);
        setProgram(null);
      }
      setSuccess(`La matière « ${subject.name_fr} » a été retirée du niveau ${activeLevel.code}.`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de la suppression de la matière pour ce niveau.");
      setTimeout(() => setError(null), 3000);
    }
  };

  const weeksCount = program?.weeks?.length ?? 0;
  const coursesCount = program?.weeks?.reduce((sum, w) => sum + w.lessons.length, 0) ?? 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <span className="admin-loading-spinner" />
      </div>
    );
  }

  return (
    <div>
      {error && <div className="admin-alert mb-6">{error}</div>}
      {success && <div className="admin-alert mb-6" style={{ backgroundColor: "#d1fae5", borderColor: "#a7f3d0", color: "#065f46" }}>{success}</div>}

      {/* ── STEP 1 : choose level ── */}
      {!activeLevel && (
        <div>
          <div className="admin-header-row">
            <div>
              <h1 className="admin-header-title">Programmes</h1>
              <p className="admin-header-subtitle">
                Choisissez un niveau scolaire, puis la matière, pour construire les semaines et les cours.
              </p>
            </div>
            <button onClick={() => setShowLevelForm((v) => !v)} className="admin-btn">
              + Ajouter un niveau
            </button>
          </div>

          {showLevelForm && (
            <form onSubmit={addLevel} className="admin-card p-6 space-y-4 mb-8 border-2 border-primary/30">
              <h2 className="admin-card-title">Ajouter un niveau scolaire</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className={labelClass}>Code *</label>
                  <input value={levelForm.code} onChange={(e) => setLevelForm({ ...levelForm, code: e.target.value })} className={inputClass} placeholder="Ex : 1AC, 2BAC" required />
                </div>
                <div>
                  <label className={labelClass}>Nom (FR) *</label>
                  <input value={levelForm.name_fr} onChange={(e) => setLevelForm({ ...levelForm, name_fr: e.target.value })} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Nom (AR) *</label>
                  <input value={levelForm.name_ar} onChange={(e) => setLevelForm({ ...levelForm, name_ar: e.target.value })} className={inputClass} dir="rtl" required />
                </div>
                <div>
                  <label className={labelClass}>Ordre d'affichage</label>
                  <input type="number" value={levelForm.sort_order} onChange={(e) => setLevelForm({ ...levelForm, sort_order: parseInt(e.target.value) || 1 })} className={inputClass} />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowLevelForm(false)} className="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition text-sm">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-gradient-premium text-white rounded-xl font-semibold hover:opacity-90 transition text-sm disabled:opacity-60">
                  {saving ? "Ajout…" : "Ajouter le niveau"}
                </button>
              </div>
            </form>
          )}

          <div className="admin-step-grid">
            {levels.map((level) => (
              <div key={level.id} className="admin-step-card" onClick={() => handleSelectLevel(level)} role="button" tabIndex={0}>
                <span className="admin-step-card-code">{level.code}</span>
                <span className="admin-step-card-title">{level.name_fr}</span>
                <div className="flex items-center justify-between gap-2">
                  <span className="admin-step-card-meta" dir="rtl">{level.name_ar}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteLevel(level);
                    }}
                    className="text-red-500 hover:bg-red-50 rounded-lg p-1.5 transition shrink-0"
                    title={`Supprimer le niveau ${level.code}`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
            {levels.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-8">Aucun niveau. Ajoutez-en un.</p>
            )}
          </div>
        </div>
      )}

      {/* ── STEP 2 : choose subject ── */}
      {activeLevel && !activeSubject && (
        <div>
          <div className="admin-breadcrumb">
            <button className="admin-breadcrumb-item back" onClick={goToLevels}>
              ← Niveaux
            </button>
            <span className="admin-breadcrumb-sep">/</span>
            <span className="admin-breadcrumb-item current">{activeLevel.code} · {activeLevel.name_fr}</span>
          </div>

          <div className="admin-header-row">
            <div>
              <h1 className="admin-step-title">Matières — {activeLevel.name_fr}</h1>
              <p className="admin-step-subtitle">Sélectionnez une matière pour gérer ses semaines et ses cours.</p>
            </div>
            <button onClick={() => setShowSubjectForm((v) => !v)} className="admin-btn">
              + Ajouter une matière
            </button>
          </div>

          {showSubjectForm && (
            <form onSubmit={addSubject} className="admin-card p-6 space-y-4 mb-8 border-2 border-primary/30">
              <h2 className="admin-card-title">Ajouter une matière</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className={labelClass}>Code *</label>
                  <input value={subjectForm.code} onChange={(e) => setSubjectForm({ ...subjectForm, code: e.target.value })} className={inputClass} placeholder="Ex : MATH, PC" required />
                </div>
                <div>
                  <label className={labelClass}>Nom (FR) *</label>
                  <input value={subjectForm.name_fr} onChange={(e) => setSubjectForm({ ...subjectForm, name_fr: e.target.value })} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Nom (AR) *</label>
                  <input value={subjectForm.name_ar} onChange={(e) => setSubjectForm({ ...subjectForm, name_ar: e.target.value })} className={inputClass} dir="rtl" required />
                </div>
                <div>
                  <label className={labelClass}>Ordre d'affichage</label>
                  <input type="number" value={subjectForm.sort_order} onChange={(e) => setSubjectForm({ ...subjectForm, sort_order: parseInt(e.target.value) || 1 })} className={inputClass} />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowSubjectForm(false)} className="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition text-sm">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-gradient-premium text-white rounded-xl font-semibold hover:opacity-90 transition text-sm disabled:opacity-60">
                  {saving ? "Ajout…" : "Ajouter la matière"}
                </button>
              </div>
            </form>
          )}

          <div className="admin-step-grid">
            {subjects
              .filter((subject) => levelPrograms.some((p) => p.subject_id === subject.id))
              .map((subject) => {
              return (
                <div key={subject.id} className="admin-step-card" onClick={() => handleSelectSubject(subject)} role="button" tabIndex={0}>
                  <span className="admin-step-card-code">{subject.code}</span>
                  <span className="admin-step-card-title">{subject.name_fr}</span>
                  <span className="admin-step-card-meta" dir="rtl">{subject.name_ar}</span>
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <span className="admin-badge success">
                      Programme prêt
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSubject(subject);
                      }}
                      className="text-red-500 hover:bg-red-50 rounded-lg p-1.5 transition shrink-0"
                      title={`Retirer la matière ${subject.name_fr} du niveau ${activeLevel.code}`}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
            {subjects.filter((subject) => levelPrograms.some((p) => p.subject_id === subject.id)).length === 0 && (
              <p className="text-sm text-slate-400 text-center py-8">Aucune matière. Ajoutez-en une.</p>
            )}
          </div>
        </div>
      )}

      {/* ── STEP 3 : weeks ── */}
      {activeLevel && activeSubject && !activeWeek && (
        <div>
          <div className="admin-breadcrumb">
            <button className="admin-breadcrumb-item back" onClick={() => handleSelectLevel(activeLevel)}>
              ← Niveaux
            </button>
            <span className="admin-breadcrumb-sep">/</span>
            <button className="admin-breadcrumb-item" onClick={() => { setActiveSubjectId(null); setProgram(null); }}>
              {activeSubject.name_fr}
            </button>
            <span className="admin-breadcrumb-sep">/</span>
            <span className="admin-breadcrumb-item current">Semaines</span>
            <button className="admin-breadcrumb-fiche-btn" onClick={() => setShowFiche(true)}>
              <svg className="admin-nav-icon admin-nav-icon-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Fiche programme
            </button>
          </div>

          <div className="admin-header-row">
            <div>
              <h1 className="admin-step-title">
                Semaines — {activeSubject.name_fr} ({activeLevel.code})
              </h1>
              <p className="admin-step-subtitle">
                {program?.name_fr ?? "Chargement du programme…"} · {weeksCount} semaine(s) · {coursesCount} cours
              </p>
            </div>
            <button onClick={() => setShowWeekForm((v) => !v)} className="admin-btn">
              + Ajouter une semaine
            </button>
          </div>

          {programLoading ? (
            <div className="flex justify-center py-32">
              <span className="admin-loading-spinner" />
            </div>
          ) : (
            <>
              {showWeekForm && (
                <form onSubmit={addWeek} className="admin-card p-6 space-y-4 mb-8 border-2 border-primary/30">
                  <h2 className="admin-card-title">Ajouter une semaine</h2>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>N° de semaine *</label>
                      <input type="number" min={1} value={weekForm.week_number} onChange={(e) => setWeekForm({ ...weekForm, week_number: parseInt(e.target.value) || 1 })} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Titre (FR) *</label>
                      <input value={weekForm.title_fr} onChange={(e) => setWeekForm({ ...weekForm, title_fr: e.target.value })} className={inputClass} placeholder="Ex : Calculer et mesurer" required />
                    </div>
                    <div>
                      <label className={labelClass}>Titre (AR) *</label>
                      <input value={weekForm.title_ar} onChange={(e) => setWeekForm({ ...weekForm, title_ar: e.target.value })} className={inputClass} dir="rtl" required />
                    </div>
                    <div>
                      <label className={labelClass}>Objectifs d'apprentissage (FR)</label>
                      <textarea value={weekForm.learning_objectives_fr} onChange={(e) => setWeekForm({ ...weekForm, learning_objectives_fr: e.target.value })} className={`${inputClass} resize-none`} rows={2} />
                    </div>
                    <div>
                      <label className={labelClass}>Objectifs d'apprentissage (AR)</label>
                      <textarea value={weekForm.learning_objectives_ar} onChange={(e) => setWeekForm({ ...weekForm, learning_objectives_ar: e.target.value })} className={`${inputClass} resize-none`} rows={2} dir="rtl" />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3">
                    <button type="button" onClick={() => setShowWeekForm(false)} className="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition text-sm">
                      Annuler
                    </button>
                    <button type="submit" disabled={saving} className="px-5 py-2 bg-gradient-premium text-white rounded-xl font-semibold hover:opacity-90 transition text-sm disabled:opacity-60">
                      {saving ? "Création…" : "Créer la semaine"}
                    </button>
                  </div>
                </form>
              )}

              <div className="admin-step-grid">
                {(program?.weeks ?? []).map((week) => (
                  <div key={week.id} className="admin-step-card" onClick={() => setActiveWeekId(week.id)}>
                    <span className="admin-step-card-code">Semaine {week.week_number}</span>
                    <span className="admin-step-card-title">{week.title_fr}</span>
                    <span className="admin-step-card-meta" dir="rtl">{week.title_ar}</span>
                    <span className="admin-step-card-meta">
                      <strong>{week.lessons.length}</strong> cours · <strong>{week.lessons.reduce((s, l) => s + (l.estimated_minutes ?? 0), 0)}</strong> min
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteWeek(week);
                      }}
                      className="mt-2 self-start text-xs px-3 py-1.5 font-semibold bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                    >
                      Supprimer
                    </button>
                  </div>
                ))}
                {(program?.weeks ?? []).length === 0 && (
                  <p className="text-sm text-slate-400 text-center py-8 col-span-full">
                    Aucune semaine. Cliquez sur « Ajouter une semaine ».
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ── STEP 4 : courses of a week ── */}
      {activeWeek && !activeLesson && (
        <div>
          <div className="admin-breadcrumb">
            <button className="admin-breadcrumb-item back" onClick={() => { setActiveWeekId(null); }}>
              ← Semaines
            </button>
            <span className="admin-breadcrumb-sep">/</span>
            <button className="admin-breadcrumb-item" onClick={() => { setActiveSubjectId(null); setProgram(null); }}>
              {activeSubject?.name_fr}
            </button>
            <span className="admin-breadcrumb-sep">/</span>
            <span className="admin-breadcrumb-item current">
              SEMAINE {activeWeek.week_number} — {activeWeek.title_fr}
            </span>
            <button className="admin-breadcrumb-fiche-btn" onClick={() => setShowFiche(true)}>
              <svg className="admin-nav-icon admin-nav-icon-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Fiche programme
            </button>
          </div>

          <div className="admin-header-row">
            <div>
              <h1 className="admin-step-title">
                Cours — Semaine {activeWeek.week_number} · {activeWeek.title_fr}
              </h1>
              <p className="admin-step-subtitle">
                {activeWeek.lessons.length} cours sur {MAX_COURSES_PER_WEEK} maximum par semaine.
              </p>
            </div>
            <button
              onClick={() => setShowLessonForm((v) => !v)}
              className="admin-btn"
              disabled={activeWeek.lessons.length >= MAX_COURSES_PER_WEEK}
            >
              + Ajouter un cours
            </button>
          </div>

          {activeWeek.lessons.length >= MAX_COURSES_PER_WEEK && (
            <div className="admin-alert mb-6">Limite atteinte : une semaine ne peut pas dépasser {MAX_COURSES_PER_WEEK} cours.</div>
          )}

          {showLessonForm && (
            <form onSubmit={addLesson} className="admin-card p-6 space-y-4 mb-8 border-2 border-primary/30">
              <h2 className="admin-card-title">Ajouter un cours</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>N° de cours *</label>
                  <input type="number" min={1} value={lessonForm.lesson_number} onChange={(e) => setLessonForm({ ...lessonForm, lesson_number: parseInt(e.target.value) || 1 })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Durée estimée (min)</label>
                  <input type="number" min={1} value={lessonForm.estimated_minutes} onChange={(e) => setLessonForm({ ...lessonForm, estimated_minutes: parseInt(e.target.value) || 15 })} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Titre du cours (FR) *</label>
                  <input value={lessonForm.title_fr} onChange={(e) => setLessonForm({ ...lessonForm, title_fr: e.target.value })} className={inputClass} placeholder="Ex : Calculer des longueurs" required />
                </div>
                <div>
                  <label className={labelClass}>Titre du cours (AR) *</label>
                  <input value={lessonForm.title_ar} onChange={(e) => setLessonForm({ ...lessonForm, title_ar: e.target.value })} className={inputClass} dir="rtl" required />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowLessonForm(false)} className="px-5 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold hover:bg-slate-200 transition text-sm">
                  Annuler
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 bg-gradient-premium text-white rounded-xl font-semibold hover:opacity-90 transition text-sm disabled:opacity-60">
                  {saving ? "Création…" : "Créer le cours"}
                </button>
              </div>
            </form>
          )}

          <div className="admin-step-grid">
            {activeWeek.lessons.map((lesson) => (
              <div key={lesson.id} className="admin-step-card" onClick={() => setActiveLessonId(lesson.id)}>
                <span className="admin-step-card-code">Cours {lesson.lesson_number}</span>
                <span className="admin-step-card-title">{lesson.title_fr}</span>
                <span className="admin-step-card-meta" dir="rtl">{lesson.title_ar}</span>
                <span className="admin-step-card-meta">
                  {lesson.estimated_minutes ?? "—"} min · <strong>{lesson.learning_items.length}</strong> élément(s) · <strong>{lesson.assessments.length}</strong> quiz
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteLesson(lesson);
                  }}
                  className="mt-2 self-start text-xs px-3 py-1.5 font-semibold bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                >
                  Supprimer
                </button>
              </div>
            ))}
            {activeWeek.lessons.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-8 col-span-full">
                Aucun cours. Cliquez sur « Ajouter un cours ».
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── STEP 5 : course detail ── */}
      {activeLesson && activeWeek && program && (
        <div>
          <div className="admin-breadcrumb">
            <button className="admin-breadcrumb-item back" onClick={() => { setActiveLessonId(null); }}>
              ← Cours
            </button>
            <span className="admin-breadcrumb-sep">/</span>
            <button className="admin-breadcrumb-item" onClick={() => { setActiveSubjectId(null); setProgram(null); }}>
              {activeSubject?.name_fr}
            </button>
            <span className="admin-breadcrumb-sep">/</span>
            <button className="admin-breadcrumb-item" onClick={() => { setActiveWeekId(null); }}>
              SEMAINE {activeWeek.week_number}
            </button>
            <span className="admin-breadcrumb-sep">/</span>
            <span className="admin-breadcrumb-item current">{activeLesson.title_fr}</span>
            <button className="admin-breadcrumb-fiche-btn" onClick={() => setShowFiche(true)}>
              <svg className="admin-nav-icon admin-nav-icon-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Fiche programme
            </button>
          </div>

          <div className="admin-card p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Cours {activeLesson.lesson_number} — {activeLesson.title_fr}
                </h2>
                <p className="text-sm text-slate-500" dir="rtl">{activeLesson.title_ar}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveLessonId(null)}
                  className="px-3 py-1.5 text-xs font-semibold bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition"
                >
                  ← Retour aux cours
                </button>
              </div>
            </div>

          </div>

          <div className="grid lg:grid-cols-2 gap-6 items-start">
            <LearningItemsTab programId={program.id} weekId={activeWeek.id} lesson={activeLesson} onReload={refreshProgram} />
            <QuizTab programId={program.id} weekId={activeWeek.id} lesson={activeLesson} onReload={refreshProgram} />
          </div>
        </div>
      )}

      {/* ── Program fiche modal ── */}
      {showFiche && program && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4" onClick={() => setShowFiche(false)}>
          <div className="bg-white rounded-xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold">Fiche du programme</h3>
              <button onClick={() => setShowFiche(false)} className="text-slate-400 hover:text-slate-700 p-1 transition">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex items-center gap-3 mb-4">
              <span className="admin-badge success">{program.code}</span>
              <span className={`admin-badge ${program.status === "published" ? "success" : ""}`}>
                {program.status === "published" ? "Publié" : "Brouillon"}
              </span>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm mb-5">
              <div className="bg-slate-50 rounded-lg p-3">
                <dt className="text-xs text-slate-400 mb-1">Niveau</dt>
                <dd className="font-semibold">{activeLevel?.name_fr ?? program.gradeLevel?.name_fr ?? "—"}</dd>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <dt className="text-xs text-slate-400 mb-1">Matière</dt>
                <dd className="font-semibold">{activeSubject?.name_fr ?? program.subject?.name_fr ?? "—"}</dd>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <dt className="text-xs text-slate-400 mb-1">Nombre de semaines</dt>
                <dd className="font-semibold">{weeksCount}</dd>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <dt className="text-xs text-slate-400 mb-1">Nombre de cours</dt>
                <dd className="font-semibold">{coursesCount}</dd>
              </div>
            </dl>

            <h4 className="font-semibold text-sm mb-2">Semaines et cours</h4>
            <div className="space-y-3">
              {(program.weeks ?? []).map((week) => (
                <div key={week.id} className="border border-slate-100 rounded-lg p-3">
                  <p className="text-sm font-semibold text-slate-900">
                    Semaine {week.week_number} — {week.title_fr}
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {week.lessons.length === 0 && (
                      <span className="text-xs text-slate-400">Aucun cours</span>
                    )}
                    {week.lessons.map((lesson) => (
                      <span key={lesson.id} className="text-xs px-2 py-1 bg-indigo-50 text-indigo-600 rounded-full font-medium">
                        {lesson.title_fr}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
              {(program.weeks ?? []).length === 0 && (
                <p className="text-sm text-slate-400">Aucune semaine pour l'instant.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}