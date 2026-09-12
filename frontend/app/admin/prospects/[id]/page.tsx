"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import "../../../admin/admin.css";
import { crmApi, type ProspectAttemptsDetail } from "@/lib/services";
import { LEVEL_LABELS } from "@/lib/types";

const TYPE_LABELS: Record<string, string> = {
  single_choice: "QCM",
  true_false: "Vrai / Faux",
};

const LEVEL_STYLES: Record<string, string> = {
  level_1: "admin-badge warning",
  level_2: "admin-badge",
  level_3: "admin-badge success",
};

export default function ProspectAttemptDetailPage() {
  const params = useParams<{ id: string }>();
  const userId = parseInt(params.id, 10);

  const [detail, setDetail] = useState<ProspectAttemptsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    crmApi
      .attempts(userId)
      .then((res) => {
        if (cancelled) return;
        setDetail(res.data);
      })
      .catch((err: { message?: string }) => {
        if (!cancelled) setError(err.message ?? "Impossible de charger le résultat.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const totalScore = detail
    ? detail.attempts.reduce((sum, a) => sum + (a.score_percent ?? 0), 0)
    : 0;
  const averageScore = detail && detail.attempts.length > 0
    ? Math.round(totalScore / detail.attempts.length)
    : null;

  return (
    <div>
      <div className="admin-breadcrumb">
        <Link href="/admin/prospects" className="admin-breadcrumb-item back">
          ← Retour aux inscriptions
        </Link>
      </div>

      {error && <div className="admin-alert mb-6">{error}</div>}

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <span className="admin-loading-spinner" />
        </div>
      ) : !detail ? (
        <div className="admin-card p-8 text-center text-slate-400">
          Aucun résultat de test pour cette inscription.
        </div>
      ) : (
        <>
          <div className="admin-header-row">
            <div>
              <h1 className="admin-header-title">
                Résultat — {detail.student_name}
              </h1>
              <p className="admin-header-subtitle">
                {detail.parent_name} · {detail.email ?? "—"} · {detail.phone ?? "—"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              {averageScore != null && (
                <div className="admin-card p-4 text-center" style={{ margin: 0 }}>
                  <p className="text-2xl font-bold" style={{ color: "var(--admin-primary)" }}>
                    {averageScore}%
                  </p>
                  <p className="text-xs" style={{ color: "var(--admin-text-muted)" }}>
                    Score moyen ({detail.attempts.length} matière(s))
                  </p>
                </div>
              )}
            </div>
          </div>

          <section className="admin-card p-6 mb-6">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Historique des appels</h2>
                <p className="text-sm text-slate-500">Dates, durée, notes et décisions conservées.</p>
              </div>
              <span className="admin-badge">{detail.calls.length} appel(s)</span>
            </div>
            {detail.calls.length === 0 ? (
              <p className="text-sm text-slate-400">Aucun appel enregistré.</p>
            ) : (
              <div className="space-y-4">
                {detail.calls.map((call) => (
                  <article key={call.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {call.direction === "inbound" ? "Appel entrant" : "Appel sortant"}
                        </p>
                        <p className="text-xs text-slate-500">Date : {formatDate(call.started_at)}</p>
                        <p className="text-xs text-slate-500">
                          Début : {formatTime(call.started_at)} · Fin : {call.ended_at ? formatTime(call.ended_at) : "En cours"}
                        </p>
                      </div>
                      <span className="admin-badge success">{formatCallDuration(call.duration_seconds)}</span>
                    </div>
                    <p className="text-sm text-slate-600 mt-3">Notes : {call.notes || "Aucune note"}</p>
                    <p className="text-sm text-slate-600 mt-2">
                      Résultat : <strong>{CALL_OUTCOME_LABELS[call.outcome ?? ""] ?? "Non renseigné"}</strong>
                    </p>
                    {call.next_call_at && (
                      <p className="text-sm text-amber-700 mt-2">Rappel : {formatDateTime(call.next_call_at)}</p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <div className="space-y-6">
            {detail.attempts.length === 0 && (
              <div className="admin-card p-8 text-center text-slate-400">
                Aucune tentative notée pour cet élève.
              </div>
            )}

            {detail.attempts.map((attempt) => (
              <div key={attempt.id} className="admin-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="admin-badge success">{attempt.subject?.name_fr ?? "—"}</span>
                      {attempt.grade_level && (
                        <span className="admin-badge">{attempt.grade_level.name_fr}</span>
                      )}
                      {attempt.result_level && (
                        <span className={LEVEL_STYLES[attempt.result_level] ?? "admin-badge"}>
                          {LEVEL_LABELS[attempt.result_level]}
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 mt-2">{attempt.title_fr}</h2>
                    <p className="text-xs text-slate-400">
                      Testé le {attempt.submitted_at ?? "—"}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-2xl font-bold" style={{ color: "var(--admin-primary)" }}>
                      {Math.round(attempt.score_percent ?? 0)}%
                    </p>
                    <p className="text-xs text-slate-500">
                      {attempt.score_points ?? 0} / {attempt.max_points ?? 0} points
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {attempt.questions.map((q, qi) => {
                    const selected = q.selected_option_id;
                    const answeredText =
                      q.question_type === "true_false"
                        ? q.answer_text
                        : q.options.find((o) => o.id === selected)?.option_text_fr ?? null;
                    return (
                      <div key={q.question_id} className="bg-slate-50 border border-slate-100 rounded-xl p-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-violet-50 text-violet-600">
                                {TYPE_LABELS[q.question_type] ?? q.question_type}
                              </span>
                              <span className="text-xs text-slate-400">
                                Question {qi + 1} · {Number(q.points) || 0} pt
                              </span>
                              <span
                                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                                  q.is_correct
                                    ? "bg-emerald-50 text-emerald-700"
                                    : "bg-red-50 text-red-600"
                                }`}
                              >
                                {q.is_correct
                                  ? `Correct (+${Number(q.points_awarded) || 0} pt)`
                                  : `Incorrect (${Number(q.points_awarded) || 0} pt)`}
                              </span>
                            </div>
                            <p className="font-semibold text-slate-900 mt-2">{q.prompt_fr}</p>
                            {q.prompt_ar && (
                              <p className="text-sm text-slate-500" dir="rtl">
                                {q.prompt_ar}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 space-y-1.5">
                          {q.options.map((opt) => {
                            const isSelected = opt.id === selected;
                            const isCorrect = opt.is_correct;
                            let cls = "bg-white text-slate-500 border border-slate-200";
                            if (isCorrect) cls = "bg-emerald-50 text-emerald-700 border border-emerald-200";
                            else if (isSelected) cls = "bg-red-50 text-red-600 border border-red-200";
                            return (
                              <div
                                key={opt.id}
                                className={`px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${cls}`}
                              >
                                <span className="w-4 shrink-0">
                                  {isSelected && "•"}
                                  {isCorrect && !isSelected && "✓"}
                                </span>
                                <span>{opt.option_text_fr}</span>
                                {isSelected && (
                                  <span className="ml-auto text-[10px] font-bold uppercase">Ta réponse</span>
                                )}
                                {isCorrect && !isSelected && (
                                  <span className="ml-auto text-[10px] font-bold uppercase">Réponse correcte</span>
                                )}
                              </div>
                            );
                          })}
                          {q.question_type === "true_false" && answeredText && (
                            <p className="text-xs text-slate-500 mt-1">
                              Réponse : <strong>{answeredText}</strong>
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {attempt.questions.length === 0 && (
                    <p className="text-sm text-slate-400">Aucune question enregistrée.</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const CALL_OUTCOME_LABELS: Record<string, string> = {
  interested: "Intéressé",
  not_interested: "Non intéressé",
  callback_requested: "Rappel demandé",
  no_answer: "Sans réponse",
  wrong_number: "Numéro incorrect",
  unclear: "Réponse non claire",
};

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatTime(value: string): string {
  return new Date(value).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateTime(value: string): string {
  return `${formatDate(value)} à ${formatTime(value)}`;
}

function formatCallDuration(seconds: number | null): string {
  if (seconds === null) return "Durée inconnue";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes} min ${remainingSeconds.toString().padStart(2, "0")} s`;
}