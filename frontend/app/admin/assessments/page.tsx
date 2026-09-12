/* eslint-disable react/no-unescaped-entities */
"use client";

import { useEffect, useState, useRef } from "react";
import { useConfirm } from "@/app/components/ConfirmModal";
import {
  catalogApi,
  placementTestApi,
  type AdminAssessment,
  type AdminAssessmentQuestion,
  type GradeLevel,
  type Subject,
} from "@/lib/services";

interface OptionDraft {
  option_text_fr: string;
  is_correct: boolean;
}

interface QuestionDraft {
  question_type: "single_choice" | "true_false";
  prompt_fr: string;
  points: number;
  options: OptionDraft[];
  is_true: boolean;
}

const EMPTY_QUESTION: QuestionDraft = {
  question_type: "single_choice",
  prompt_fr: "",
  points: 1,
  options: [
    { option_text_fr: "", is_correct: true },
    { option_text_fr: "", is_correct: false },
    { option_text_fr: "", is_correct: false },
  ],
  is_true: true,
};

export default function AdminAssessmentsPage() {
  const [gradeLevels, setGradeLevels] = useState<GradeLevel[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [assessments, setAssessments] = useState<AdminAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [selectedLevelId, setSelectedLevelId] = useState<number | "">("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | "">("");
  const [activeAssessment, setActiveAssessment] = useState<AdminAssessment | null>(null);
  const [creating, setCreating] = useState(false);

  const [question, setQuestion] = useState<QuestionDraft>(EMPTY_QUESTION);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const addFormRef = useRef<HTMLFormElement>(null);
  const { confirm } = useConfirm();

  const [showAddLevel, setShowAddLevel] = useState(false);
  const [newLevel, setNewLevel] = useState({ code: "", name_fr: "", name_ar: "", sort_order: 1 });
  const [addingLevel, setAddingLevel] = useState(false);

  const [showAddSubject, setShowAddSubject] = useState(false);
  const [newSubject, setNewSubject] = useState({ code: "", name_fr: "", name_ar: "", sort_order: 1 });
  const [addingSubject, setAddingSubject] = useState(false);

  const [questionsPerAttempt, setQuestionsPerAttempt] = useState<number>(10);
  const [savingQuestionsPerAttempt, setSavingQuestionsPerAttempt] = useState(false);
  const [showTestsList, setShowTestsList] = useState(false);

  const applyActiveAssessment = (a: AdminAssessment | null) => {
    setActiveAssessment(a);
    setQuestionsPerAttempt(a?.questions_per_attempt ?? 10);
  };

  const loadData = async (cancelled = false) => {
    try {
      const [catalog, list] = await Promise.all([catalogApi.get(), placementTestApi.list()]);
      if (cancelled) return;
      setGradeLevels(catalog.grade_levels);
      setSubjects(catalog.subjects);
      setAssessments(list.data);
    } catch {
      if (!cancelled) setError("Impossible de charger les données.");
    } finally {
      if (!cancelled) setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    Promise.all([catalogApi.get(), placementTestApi.list()])
      .then(([catalog, list]) => {
        if (cancelled) return;
        setGradeLevels(catalog.grade_levels);
        setSubjects(catalog.subjects);
        setAssessments(list.data);
      })
      .catch(() => {
        if (!cancelled) setError("Impossible de charger les données.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const matchingAssessment =
    selectedLevelId !== "" && selectedSubjectId !== ""
      ? assessments.find(
          (a) =>
            a.grade_level_id === selectedLevelId && a.subject_id === selectedSubjectId,
        )
      : undefined;

  const handleSelectLevel = (val: string) => {
    if (val === "ADD_NEW") {
      setShowAddLevel(true);
      return;
    }
    const levelId = val ? parseInt(val) : "";
    setSelectedLevelId(levelId);
    checkAndLoadAssessment(levelId, selectedSubjectId);
  };

  const handleSelectSubject = (val: string) => {
    if (val === "ADD_NEW") {
      setShowAddSubject(true);
      return;
    }
    const subjectId = val ? parseInt(val) : "";
    setSelectedSubjectId(subjectId);
    checkAndLoadAssessment(selectedLevelId, subjectId);
  };

  const checkAndLoadAssessment = async (levelId: number | "", subjectId: number | "") => {
    setActionError(null);
    const found =
      levelId !== "" && subjectId !== ""
        ? assessments.find((a) => a.grade_level_id === levelId && a.subject_id === subjectId)
        : undefined;

    if (found) {
      try {
        const detail = await placementTestApi.show(found.id);
        applyActiveAssessment(detail.data);
      } catch {
        setActionError("Impossible de charger le test.");
      }
    } else {
      applyActiveAssessment(null);
    }
  };

  const handleCreateLevel = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingLevel(true);
    try {
      const res = await catalogApi.createGradeLevel(newLevel);
      await loadData();
      setSelectedLevelId(res.id);
      setShowAddLevel(false);
      setNewLevel({ code: "", name_fr: "", name_ar: "", sort_order: 1 });
      checkAndLoadAssessment(res.id, selectedSubjectId);
    } catch (err) {
      const e = err as { message?: string };
      alert(e.message || "Erreur lors de la création du niveau.");
    } finally {
      setAddingLevel(false);
    }
  };

  const handleCreateSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingSubject(true);
    try {
      const res = await catalogApi.createSubject(newSubject);
      await loadData();
      setSelectedSubjectId(res.id);
      setShowAddSubject(false);
      setNewSubject({ code: "", name_fr: "", name_ar: "", sort_order: 1 });
      checkAndLoadAssessment(selectedLevelId, res.id);
    } catch (err) {
      const e = err as { message?: string };
      alert(e.message || "Erreur lors de la création de la matière.");
    } finally {
      setAddingSubject(false);
    }
  };

  const refreshActive = async () => {
    if (!activeAssessment) return;
    try {
      const detail = await placementTestApi.show(activeAssessment.id);
      setActiveAssessment(detail.data);
    } catch {
      // reload list even if detail refresh fails
    }
    const list = await placementTestApi.list();
    setAssessments(list.data);
  };

  const handleCreate = async () => {
    if (selectedLevelId === "" || selectedSubjectId === "") return;
    const l = gradeLevels.find((x) => x.id === selectedLevelId);
    const s = subjects.find((x) => x.id === selectedSubjectId);
    if (!l || !s) return;

    setCreating(true);
    setActionError(null);
    try {
      const res = await placementTestApi.create(l.id, s.id);
      setAssessments((prev) => [...prev, res.assessment]);
      applyActiveAssessment(res.assessment);
    } catch (err) {
      const e = err as { message?: string };
      setActionError(e.message ?? "Erreur lors de la création.");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTest = async () => {
    if (!activeAssessment) return;
    const ok = await confirm(`Êtes-vous sûr de vouloir supprimer le test « ${activeAssessment.title_fr} » et toutes ses questions ?`);
    if (!ok) return;

    try {
      await placementTestApi.destroy(activeAssessment.id);
      applyActiveAssessment(null);
      const list = await placementTestApi.list();
      setAssessments(list.data);
    } catch (err) {
      const e = err as { message?: string };
      setActionError(e.message ?? "Erreur lors de la suppression du test.");
    }
  };

  const handleSaveQuestionsPerAttempt = async () => {
    if (!activeAssessment) return;
    setSavingQuestionsPerAttempt(true);
    setActionError(null);
    try {
      const res = await placementTestApi.update(activeAssessment.id, { questions_per_attempt: Math.max(1, questionsPerAttempt) });
      applyActiveAssessment({ ...activeAssessment, questions_per_attempt: res.test.questions_per_attempt });
    } catch (err) {
      const e = err as { message?: string };
      setActionError(e.message ?? "Erreur lors de l'enregistrement.");
    } finally {
      setSavingQuestionsPerAttempt(false);
    }
  };

  const setSingleChoice = () => setQuestion({ ...EMPTY_QUESTION, question_type: "single_choice" });
  const setTrueFalse = () => setQuestion({ ...EMPTY_QUESTION, question_type: "true_false" });

  const updateQuestion = (patch: Partial<QuestionDraft>) => setQuestion((prev) => ({ ...prev, ...patch }));
  const updateOption = (index: number, patch: Partial<OptionDraft>) => {
    setQuestion((prev) => ({
      ...prev,
      options: prev.options.map((opt, i) => (i === index ? { ...opt, ...patch } : opt)),
    }));
  };

  const addOption = () => setQuestion((prev) => ({ ...prev, options: [...prev.options, { option_text_fr: "", is_correct: false }] }));
  const removeOption = (index: number) => setQuestion((prev) => ({ ...prev, options: prev.options.filter((_, i) => i !== index) }));

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAssessment || saving) return;
    setActionError(null);
    if (!question.prompt_fr.trim()) {
      setActionError("Renseignez l'intitulé de la question.");
      return;
    }
    if (question.question_type === "single_choice") {
      const filledOptions = question.options.filter((o) => o.option_text_fr.trim());
      if (filledOptions.length < 2 || !filledOptions.some((o) => o.is_correct)) {
        setActionError("Renseignez au moins 2 options et indiquez la bonne réponse.");
        return;
      }
    }
    setSaving(true);
    try {
      await placementTestApi.addQuestion(activeAssessment.id, {
        question_type: question.question_type,
        prompt_fr: question.prompt_fr,
        points: question.points,
        options: question.question_type === "single_choice" ? question.options.filter((o) => o.option_text_fr.trim()) : undefined,
        is_true: question.question_type === "true_false" ? question.is_true : undefined,
      });
      setQuestion(EMPTY_QUESTION);
      await refreshActive();
    } catch (err) {
      const e = err as { message?: string };
      setActionError(e.message ?? "Erreur lors de l'ajout.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (q: AdminAssessmentQuestion) => {
    if (!activeAssessment) return;
    const ok = await confirm(`Supprimer la question « ${q.prompt_fr.slice(0, 60)}… » ?`);
    if (!ok) return;
    try {
      await placementTestApi.deleteQuestion(activeAssessment.id, q.id);
      await refreshActive();
    } catch (err) {
      const e = err as { message?: string };
      setActionError(e.message ?? "Erreur lors de la suppression.");
    }
  };

  const scrollToForm = () => addFormRef.current?.scrollIntoView({ behavior: 'smooth' });
  const inputClass = "w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary outline-none transition";

  if (loading) return <div className="flex items-center justify-center py-32"><span className="admin-loading-spinner" /></div>;

  const filteredQuestions = activeAssessment?.questions?.filter(q => q.prompt_fr.toLowerCase().includes(searchQuery.toLowerCase())) ?? [];

  return (
    <div>
      <div className="admin-header-row mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div>
          <h1 className="admin-header-title">Tests de positionnement</h1>
          <p className="admin-header-subtitle text-sm text-slate-500 mt-1">Rédigez les questions (QCM ou Vrai/Faux) pour chaque niveau et chaque matière.</p>
        </div>
        <button
          onClick={() => setShowTestsList((v) => !v)}
          className="admin-badge success cursor-pointer hover:opacity-80 transition"
          title="Afficher les tests existants"
        >
          {assessments.length} test(s) ▾
        </button>
      </div>

      {showTestsList && assessments.length > 0 && (
        <div className="admin-card p-5 mb-8">
          <h2 className="admin-card-title mb-3">Tests existants</h2>
          <div className="flex flex-wrap gap-2">
            {assessments.map((a) => {
              const level = gradeLevels.find((l) => l.id === a.grade_level_id);
              const subject = subjects.find((s) => s.id === a.subject_id);
              const isActive = activeAssessment?.id === a.id;
              return (
                <button
                  key={a.id}
                  onClick={async () => {
                    setSelectedLevelId(a.grade_level_id ?? "");
                    setSelectedSubjectId(a.subject_id ?? "");
                    try {
                      const detail = await placementTestApi.show(a.id);
                      applyActiveAssessment(detail.data);
                    } catch {
                      setActionError("Impossible de charger le test.");
                    }
                  }}
                  className={`px-3 py-2 rounded-xl text-sm font-semibold border-2 transition ${
                    isActive
                      ? "border-primary bg-blue-50 text-primary"
                      : "border-slate-100 text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  {level?.code ?? "?"} {subject?.name_fr ?? "?"}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && <div className="admin-alert mb-6">{error}</div>}
      {actionError && <div className="admin-alert mb-6">{actionError}</div>}

      <div className="admin-card p-6 mb-8">
        <h2 className="admin-card-title mb-4">1. Choisir le niveau et la matière</h2>
        <div className="grid md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="admin-form-label">Niveau scolaire *</label>
            <select value={selectedLevelId} onChange={(e) => handleSelectLevel(e.target.value)} className={inputClass}>
              <option value="">— Choisir un niveau —</option>
              {gradeLevels.map((level) => <option key={level.id} value={level.id}>{level.code} · {level.name_fr}</option>)}
              <option value="ADD_NEW" className="text-primary font-semibold">+ Ajouter un niveau</option>
            </select>
          </div>
          <div>
            <label className="admin-form-label">Matière *</label>
            <select value={selectedSubjectId} onChange={(e) => handleSelectSubject(e.target.value)} className={inputClass}>
              <option value="">— Choisir une matière —</option>
              {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name_fr}</option>)}
              <option value="ADD_NEW" className="text-primary font-semibold">+ Ajouter une matière</option>
            </select>
          </div>
          <div>
            {matchingAssessment ? <span className="admin-badge success inline-flex items-center justify-center w-full py-2.5">Test existant</span> : (
              <button onClick={handleCreate} disabled={selectedLevelId === "" || selectedSubjectId === "" || creating} className="admin-btn w-full">{creating ? "Création…" : "Créer le test"}</button>
            )}
          </div>
        </div>
      </div>

      {activeAssessment && (
        <>
          <div className="admin-card p-5 mb-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <h2 className="admin-card-title flex items-center gap-2">
                {activeAssessment.title_fr}
                <span className="admin-badge success">{activeAssessment.questions?.length ?? 0} question(s)</span>
              </h2>
              <div className="flex gap-2">
                <button onClick={scrollToForm} className="admin-btn">+ Ajouter une question</button>
                <button
                  onClick={handleDeleteTest}
                  className="px-5 py-2 text-sm font-semibold bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition"
                >
                  Supprimer le test
                </button>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-4">
              <span className="admin-form-label" style={{ marginBottom: 0 }}>Questions affichées au visiteur</span>
              <input
                type="number"
                min={1}
                max={50}
                value={questionsPerAttempt}
                onChange={(e) => setQuestionsPerAttempt(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-20 px-3 py-2 rounded-lg border border-slate-200 text-sm focus:ring-1 focus:ring-primary outline-none transition"
                title="Nombre de questions tirées aléatoirement par matière lors d'une tentative"
              />
              <button
                onClick={handleSaveQuestionsPerAttempt}
                disabled={savingQuestionsPerAttempt}
                className="admin-btn"
              >
                {savingQuestionsPerAttempt ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </div>
          <div className="mb-6"><input type="text" placeholder="Rechercher une question par mot-clé (ex: verbe)..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className={inputClass} /></div>
          <div className="space-y-4 mb-10">
            {filteredQuestions.map((q) => (
              <div key={q.id} className="admin-card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap"><span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-violet-50 text-violet-600">{q.question_type === "true_false" ? "Vrai / Faux" : "QCM"}</span><span className="text-xs text-slate-400">· {q.points} pt{q.points > 1 ? "s" : ""}</span></div>
                    <p className="font-semibold text-slate-900 mt-2">{q.prompt_fr}</p>
                    <div className="mt-3 flex flex-wrap gap-2">{q.options.map((opt) => <span key={opt.id} className={`px-3 py-1 rounded-full text-xs font-medium ${opt.is_correct ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-slate-50 text-slate-500 border border-slate-200"}`}>{opt.is_correct && "✓ "}{opt.option_text_fr}</span>)}</div>
                  </div>
                  <button onClick={() => handleDelete(q)} className="shrink-0 text-red-500 hover:bg-red-50 rounded-lg p-2 transition" title="Supprimer"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
                </div>
              </div>
            ))}
            {filteredQuestions.length === 0 && <div className="admin-card p-6 text-center text-slate-400 text-sm">Aucune question trouvée.</div>}
          </div>
          <h2 className="admin-card-title mb-4">2. Ajouter une question</h2>
          <form ref={addFormRef} onSubmit={handleAddQuestion} className="admin-card p-6 space-y-5">
            <div className="flex gap-3">
              <button type="button" onClick={setSingleChoice} className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${question.question_type === "single_choice" ? "bg-primary text-white" : "bg-slate-100 text-slate-600"}`}>QCM</button>
              <button type="button" onClick={setTrueFalse} className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${question.question_type === "true_false" ? "bg-primary text-white" : "bg-slate-100 text-slate-600"}`}>Vrai / Faux</button>
              <label className="ml-auto flex items-center gap-2 text-xs text-slate-600">Points<input type="number" min={1} value={question.points} onChange={(e) => updateQuestion({ points: Math.max(1, parseInt(e.target.value) || 1) })} className="w-16 px-2 py-1 border border-slate-200 rounded-lg text-sm" /></label>
            </div>
            <div>
              <label className="admin-form-label">Intitulé de la question *</label>
              <textarea value={question.prompt_fr} onChange={(e) => updateQuestion({ prompt_fr: e.target.value })} className={`${inputClass} resize-none`} rows={2} placeholder="Ex : Que signifie « mesurer » ?" />
            </div>
            {question.question_type === "true_false" ? (
              <div>
                <label className="admin-form-label">La réponse correcte est :</label>
                <div className="flex gap-3">{[true, false].map((value) => <button key={String(value)} type="button" onClick={() => updateQuestion({ is_true: value })} className={`flex-1 py-3 rounded-xl border-2 text-lg font-bold transition ${question.is_true === value ? (value ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-red-400 bg-red-50 text-red-600") : "border-slate-200 text-slate-400"}`}>{value ? "✓ Vrai" : "✗ Faux"}</button>)}</div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-2"><label className="admin-form-label">Options de réponse *</label><button type="button" onClick={addOption} className="text-sm px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition">+ Option</button></div>
                <div className="space-y-2">
                  {question.options.map((opt, index) => (
                    <div key={index} className="flex gap-3 items-center">
                      <input type="radio" name="correct_option" checked={opt.is_correct} onChange={() => setQuestion((prev) => ({ ...prev, options: prev.options.map((o, i) => ({ ...o, is_correct: i === index })) }))} className="w-4 h-4 text-primary" title="Bonne réponse" />
                      <input type="text" value={opt.option_text_fr} onChange={(e) => updateOption(index, { option_text_fr: e.target.value })} className={`${inputClass} ${opt.is_correct ? "border-emerald-300 bg-emerald-50" : ""}`} placeholder={`Option ${index + 1}`} />
                      {question.options.length > 2 && <button type="button" onClick={() => removeOption(index)} className="shrink-0 text-slate-400 hover:text-red-500 p-1 transition" title="Retirer"><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg></button>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-6 py-2.5 bg-gradient-premium text-white rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-60 shadow-md">{saving ? "Ajout en cours…" : "Ajouter la question"}</button>
          </form>
        </>
      )}

      {showAddLevel && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Ajouter un niveau scolaire</h3>
            <form onSubmit={handleCreateLevel} className="space-y-4">
              <div><label className="admin-form-label">Code (ex: 1AC, 2BAC)</label><input required className={inputClass} value={newLevel.code} onChange={e => setNewLevel({...newLevel, code: e.target.value})} /></div>
              <div><label className="admin-form-label">Nom FR</label><input required className={inputClass} value={newLevel.name_fr} onChange={e => setNewLevel({...newLevel, name_fr: e.target.value})} /></div>
              <div><label className="admin-form-label">Nom AR</label><input required className={inputClass} value={newLevel.name_ar} onChange={e => setNewLevel({...newLevel, name_ar: e.target.value})} /></div>
              <div><label className="admin-form-label">Ordre d'affichage</label><input type="number" required className={inputClass} value={newLevel.sort_order} onChange={e => setNewLevel({...newLevel, sort_order: parseInt(e.target.value) || 1})} /></div>
              <div className="flex gap-2 justify-end mt-6"><button type="button" onClick={() => setShowAddLevel(false)} className="admin-btn-outline">Annuler</button><button type="submit" disabled={addingLevel} className="admin-btn">{addingLevel ? "Ajout..." : "Ajouter"}</button></div>
            </form>
          </div>
        </div>
      )}

      {showAddSubject && (
        <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-lg font-bold mb-4">Ajouter une matière</h3>
            <form onSubmit={handleCreateSubject} className="space-y-4">
              <div><label className="admin-form-label">Code (ex: MATH, PC)</label><input required className={inputClass} value={newSubject.code} onChange={e => setNewSubject({...newSubject, code: e.target.value})} /></div>
              <div><label className="admin-form-label">Nom FR</label><input required className={inputClass} value={newSubject.name_fr} onChange={e => setNewSubject({...newSubject, name_fr: e.target.value})} /></div>
              <div><label className="admin-form-label">Nom AR</label><input required className={inputClass} value={newSubject.name_ar} onChange={e => setNewSubject({...newSubject, name_ar: e.target.value})} /></div>
              <div><label className="admin-form-label">Ordre d'affichage</label><input type="number" required className={inputClass} value={newSubject.sort_order} onChange={e => setNewSubject({...newSubject, sort_order: parseInt(e.target.value) || 1})} /></div>
              <div className="flex gap-2 justify-end mt-6"><button type="button" onClick={() => setShowAddSubject(false)} className="admin-btn-outline">Annuler</button><button type="submit" disabled={addingSubject} className="admin-btn">{addingSubject ? "Ajout..." : "Ajouter"}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
