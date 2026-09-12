"use client";

import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { crmApi, type ProspectAttemptsDetail } from "@/lib/services";
import type { Prospect, ResultLevel } from "@/lib/types";

const ACTIVE_CALL_KEY = "francoscience_active_call";

interface ActiveCallState {
  prospectId: number;
  callId: number;
  startedAt: string;
  stoppedAt: string | null;
}

function loadActiveCall(): ActiveCallState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(ACTIVE_CALL_KEY);
    return raw ? (JSON.parse(raw) as ActiveCallState) : null;
  } catch {
    return null;
  }
}

function persistActiveCall(call: ActiveCallState | null): void {
  if (typeof window === "undefined") return;
  if (call) {
    window.sessionStorage.setItem(ACTIVE_CALL_KEY, JSON.stringify(call));
  } else {
    window.sessionStorage.removeItem(ACTIVE_CALL_KEY);
  }
}

// Status simplifies: 4 seulement - comme demandé
type StatusValue = "to_contact" | "callback_scheduled" | "invited" | "not_interested" | "active";
type CallOutcome = "interested" | "not_interested" | "callback_requested" | "no_answer" | "wrong_number" | "unclear";
type CallDirection = "inbound" | "outbound";

const LEVEL_STYLES: Record<ResultLevel, string> = {
  level_1: "score-badge level-1",
  level_2: "score-badge level-2",
  level_3: "score-badge level-3",
};

const STATUS_TABS: { value: StatusValue | "all"; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "to_contact", label: "À contacter" },
  { value: "callback_scheduled", label: "Rappel prévu" },
  { value: "invited", label: "Invité" },
  { value: "active", label: "Actif" },
  { value: "not_interested", label: "Archivé" },
];

const STATUS_LABELS: Record<string, string> = {
  to_contact: "À contacter",
  callback_scheduled: "Rappel prévu",
  invited: "Invité",
  not_interested: "Archivé",
  active: "Actif",
};

export default function AdminInscriptionsPage() {
  const router = useRouter();
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusValue | "all">("all");
  const [activeCall, setActiveCallState] = useState<ActiveCallState | null>(loadActiveCall);

  const setActiveCall = (call: ActiveCallState | null) => {
    setActiveCallState(call);
    persistActiveCall(call);
  };
  const [callNotes, setCallNotes] = useState("");
  const [callOutcome, setCallOutcome] = useState<CallOutcome>("interested");
  const [callDirection, setCallDirection] = useState<CallDirection>("outbound");
  const [nextCallAt, setNextCallAt] = useState("");
  const [callElapsed, setCallElapsed] = useState(0);
  const [submittingCall, setSubmittingCall] = useState(false);
    const [callMinimized, setCallMinimized] = useState(false);
  const [reactivation, setReactivation] = useState<{ prospectId: number; parentName: string } | null>(null);
  const [reactivationReason, setReactivationReason] = useState("");
  const [resultDrawer, setResultDrawer] = useState<{ prospectId: number; data: ProspectAttemptsDetail } | null>(null);
  const [loadingResults, setLoadingResults] = useState(false);

  // Chargement avec pattern cancellation pour eviter les warnings lint
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await crmApi.prospects();
        if (!cancelled) {
          setProspects(response.data);

          // Restaure un appel en cours depuis le backend (appel jamais clôturé)
          // pour que la fenêtre réapparaisse au lieu d'une erreur "appel déjà en cours".
          const ongoing = response.data.find((p) => p.calls?.some((c) => c.ended_at === null));
          if (ongoing) {
            const call = ongoing.calls!.find((c) => c.ended_at === null)!;
            setActiveCallState({
              prospectId: ongoing.id,
              callId: call.id,
              startedAt: call.started_at,
              stoppedAt: null,
            });
          } else if (loadActiveCall()) {
            // L'appel stocké n'existe plus côté backend → nettoie le stockage
            persistActiveCall(null);
            setActiveCallState(null);
          }
        }
      } catch (err) {
        if (!cancelled) {
          const e = err as { message?: string };
          setError(e.message ?? "Impossible de charger les inscriptions.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    let list = [...prospects].sort((first, second) => {
      const firstReminder = first.call_summary?.next_call_at;
      const secondReminder = second.call_summary?.next_call_at;
      if (firstReminder && secondReminder) return new Date(firstReminder).getTime() - new Date(secondReminder).getTime();
      if (firstReminder) return -1;
      if (secondReminder) return 1;
      return 0;
    });
    if (statusFilter !== "all") {
      list = list.filter((p) => (p.global_status || p.status) === statusFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) =>
        [p.parent_name, p.student_name, p.email, p.phone]
          .filter(Boolean)
          .some((v) => (v as string).toLowerCase().includes(q)),
      );
    }
    return list;
  }, [prospects, statusFilter, search]);


  const startCall = async (prospectId: number) => {
    try {
      setError(null);
      const response = await crmApi.startCall(prospectId);
      setActiveCall({ prospectId, callId: response.data.id, startedAt: response.data.started_at, stoppedAt: null });
      setCallNotes("");
      setCallOutcome("interested");
      setCallDirection("outbound");
      setNextCallAt("");
      setCallMinimized(false);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de l'action.");
      setTimeout(() => setError(null), 3000);
    }
  };

  const openResults = async (event: MouseEvent<HTMLAnchorElement>, prospectId: number) => {
    event.preventDefault();
    setLoadingResults(true);
    setError(null);

    try {
      const response = await crmApi.attempts(prospectId);
      if (response.data) {
        setResultDrawer({ prospectId, data: response.data });
      }
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Impossible de charger les résultats.");
    } finally {
      setLoadingResults(false);
    }
  };

  const reactivateProspect = async (prospectId: number) => {
    const prospect = prospects.find((item) => item.id === prospectId);
    setReactivation({ prospectId, parentName: prospect?.parent_name ?? "Prospect" });
    setReactivationReason("");
  };

  const submitReactivation = async () => {
    if (!reactivation || !reactivationReason.trim()) return;

    try {
      const response = await crmApi.reactivate(reactivation.prospectId, reactivationReason.trim());
      setProspects((prev) => prev.map((prospect) =>
        prospect.id === reactivation.prospectId
          ? { ...prospect, status: "to_contact", global_status: "to_contact" }
          : prospect,
      ));
      setReactivation(null);
      setSuccess(response.message);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Impossible de réactiver le prospect.");
    }
  };

  useEffect(() => {
    if (!activeCall || activeCall.stoppedAt) return;
    const updateElapsed = () => setCallElapsed(Math.max(0, Math.floor((Date.now() - new Date(activeCall.startedAt).getTime()) / 1000)));
    updateElapsed();
    const timer = window.setInterval(updateElapsed, 1000);
    return () => window.clearInterval(timer);
  }, [activeCall]);

  const stopCall = async () => {
    if (!activeCall || activeCall.stoppedAt) return;
    try {
      const response = await crmApi.stopCall(activeCall.prospectId, activeCall.callId);
      const stopped: ActiveCallState = { ...activeCall, stoppedAt: response.data.ended_at };
      setActiveCall(stopped);
      setCallElapsed(response.data.duration_seconds);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Impossible d'arrêter l'appel.");
    }
  };

  const completeCall = async () => {
    if (!activeCall) return;
    if ((callOutcome === "callback_requested" || callOutcome === "no_answer") && !nextCallAt) {
      setError("Choisissez une date de rappel.");
      return;
    }

    try {
      setSubmittingCall(true);
      const response = await crmApi.completeCall(activeCall.prospectId, activeCall.callId, {
        direction: callDirection,
        outcome: callOutcome,
        notes: callNotes || undefined,
        next_call_at: nextCallAt || undefined,
      });
      const newStatus = response.data.status as StatusValue;
      setProspects((prev) => prev.map((prospect) =>
        prospect.id === activeCall.prospectId
          ? { ...prospect, status: newStatus, global_status: newStatus }
          : prospect,
      ));
      setActiveCall(null);
      setSuccess(response.message);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Impossible de clôturer l'appel.");
    } finally {
      setSubmittingCall(false);
    }
  };

  const cancelCall = async () => {
    if (!activeCall) return;
    try {
      await crmApi.cancelCall(activeCall.prospectId, activeCall.callId);
      setActiveCall(null);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Impossible d'annuler l'appel.");
    }
  };

  return (
    <div className="admin-inscriptions-page">
      <div className="admin-header">
        <div className="admin-header-content">
          <div>
            <h1 className="admin-title">Inscriptions</h1>
            <p className="admin-subtitle">Gestion des prospects : appels, invitations, activation</p>
          </div>
        </div>

        {/* Barre de recherche et Filtres par statut */}
        <div className="admin-toolbar">
          <div className="admin-search">
            <svg className="admin-search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              placeholder="Rechercher par nom d'élève ou parent, email, téléphone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="admin-filter-tabs">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.value}
                className={`admin-filter-tab ${statusFilter === tab.value ? "active" : ""}`}
                onClick={() => setStatusFilter(tab.value)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}
      </div>

      <div className="table-container">
        <table className="prospects-table">
          <thead>
            <tr>
              <th>Parent</th>
              <th>Élève</th>
              <th>Date inscription</th>
              <th>Score</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="loading-row">
                  <span className="spinner" />
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-row">Aucune inscription trouvée.</td>
              </tr>
            ) : (
              filtered.map((p) => (
                <tr key={p.id}>
                  <td className="col-parent">
                    <div className="parent-info">
                      <span className="parent-name">{p.parent_name || "---"}</span>
                      <span className="parent-contact">{p.email || "---"}</span>
                      <span className="parent-contact">{p.phone || "---"}</span>
                    </div>
                  </td>

                  <td className="col-student">
                    <div className="student-info">
                      <span className="student-name">{p.student_name || "---"}</span>
                      <span className="student-grade">
                        {p.student_grade_level ? `${p.student_grade_level.code} - ${p.student_grade_level.name_fr}` : "---"}
                      </span>
                    </div>
                  </td>

                  <td className="col-date">
                    <span className="date-full">{formatDateTime(p.created_at)}</span>
                  </td>

                  <td className="col-score">
                    {p.score_percent != null ? (
                      <span className={LEVEL_STYLES[p.result_level ?? "level_1"]}>
                        {Math.round(p.score_percent)}%
                      </span>
                    ) : (
                      <span className="score-empty">---</span>
                    )}
                  </td>

                  <td className="col-status">
                    <span className={`status-badge ${p.global_status || p.status}`}>
                      {STATUS_LABELS[p.global_status || p.status] ?? p.status}
                    </span>
                  </td>

<td className="col-actions">
                    <div className="actions-cell">
                      <a
                        href={`/admin/prospects/${p.id}`}
                        className="action-btn action-view"
                        title="Voir details"
                        onClick={(event) => openResults(event, p.id)}
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542 7-4.477 0-8.268-2.943-9.542 7z" />
                        </svg>
                      </a>

                      {(p.status === "to_contact" || p.status === "callback_scheduled") && (
                          <button
                            className="action-btn action-call"
                            onClick={() => startCall(p.id)}
                            title="Démarrer un appel"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.12.9.33 1.78.62 2.63a2 2 0 01-.45 2.11L8 9.73a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0122 16.92z" />
                            </svg>
                          </button>
                      )}

                      {p.status === "not_interested" && (
                        <button
                          className="action-btn action-call"
                          onClick={() => reactivateProspect(p.id)}
                          title="Réactiver le prospect"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12a9 9 0 0115.54-6.22L21 8m0 0V3m0 5h-5M21 12a9 9 0 01-15.54 6.22L3 16m0 0v5m0-5h5" />
                          </svg>
                        </button>
                      )}

                      {/* ACTIF : lecture seule (pas d'action sauf voir details) */}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {loadingResults && <div className="results-loading-indicator">Chargement des résultats...</div>}

      {resultDrawer && (
        <aside className="results-drawer" aria-label="Résultats du test">
          <div className="results-drawer-header">
            <div>
              <p className="call-modal-eyebrow">Résultats du test</p>
              <h2>{resultDrawer.data.student_name}</h2>
              <p>{resultDrawer.data.parent_name}</p>
            </div>
            <button type="button" className="call-modal-toggle" onClick={() => setResultDrawer(null)} aria-label="Fermer les résultats">×</button>
          </div>
          <div className="results-drawer-content">
            {resultDrawer.data.attempts.length === 0 ? (
              <p className="results-empty">Aucun résultat de test enregistré.</p>
            ) : (
              resultDrawer.data.attempts.map((attempt) => (
                <article className="result-summary" key={attempt.id}>
                  <div>
                    <h3>{attempt.title_fr}</h3>
                    <p>{attempt.subject?.name_fr ?? "Matière inconnue"}</p>
                  </div>
                  <strong>{Math.round(attempt.score_percent ?? 0)}%</strong>
                </article>
              ))
            )}
          </div>
          <button
            type="button"
            className="results-drawer-full-link"
            onClick={() => router.push(`/admin/prospects/${resultDrawer.prospectId}`)}
          >
            Ouvrir la fiche complète
          </button>
        </aside>
      )}

      {activeCall && (
        <div className={`call-modal-backdrop ${callMinimized ? "call-modal-backdrop-minimized" : ""}`} role="presentation">
          <section className={`call-modal ${callMinimized ? "call-modal-minimized" : ""}`} role="dialog" aria-modal="true" aria-labelledby="call-modal-title">
            <div className="call-modal-header">
              <div>
                <p className="call-modal-eyebrow">Appel en cours</p>
                <h2 id="call-modal-title">{prospects.find((prospect) => prospect.id === activeCall.prospectId)?.parent_name}</h2>
                <p className="call-modal-started">Commencé le {formatDateTime(activeCall.startedAt)}</p>
              </div>
              <div className="call-modal-header-actions">
                <div className="call-timer">{formatDuration(callElapsed)}</div>
                <button type="button" className="call-modal-toggle" onClick={() => setCallMinimized((value) => !value)} aria-label={callMinimized ? "Agrandir la fenêtre" : "Réduire la fenêtre"}>
                  {callMinimized ? "□" : "−"}
                </button>
              </div>
            </div>

            {!callMinimized && <>
            <label className="call-modal-field">
              Type d&apos;appel
              <select value={callDirection} onChange={(event) => setCallDirection(event.target.value as CallDirection)}>
                <option value="outbound">Appel sortant</option>
                <option value="inbound">Appel entrant du parent</option>
              </select>
            </label>
            <label className="call-modal-field">
              Notes de l&apos;appel
              <textarea value={callNotes} onChange={(event) => setCallNotes(event.target.value)} rows={5} placeholder="Saisissez les informations utiles..." />
            </label>
            <label className="call-modal-field">
              Résultat de l&apos;appel
              <select value={callOutcome} onChange={(event) => setCallOutcome(event.target.value as CallOutcome)}>
                <option value="interested">Parent intéressé, envoyer l&apos;invitation</option>
                <option value="not_interested">Parent non intéressé, archiver</option>
                <option value="callback_requested">Demande de rappel</option>
                <option value="no_answer">Ne répond pas, retenter</option>
                <option value="wrong_number">Numéro incorrect, archiver</option>
                <option value="unclear">Réponse non claire, rester à contacter</option>
              </select>
            </label>
            {(callOutcome === "callback_requested" || callOutcome === "no_answer") && (
              <label className="call-modal-field">
                Date et heure du rappel
                <input type="datetime-local" value={nextCallAt} onChange={(event) => setNextCallAt(event.target.value)} />
              </label>
            )}
            <div className="call-modal-actions">
              {!activeCall.stoppedAt && (
                <button type="button" className="call-modal-stop" onClick={stopCall} disabled={submittingCall}>Arrêter l&apos;appel</button>
              )}
              {!activeCall.stoppedAt && (
                <button type="button" className="call-modal-cancel" onClick={cancelCall} disabled={submittingCall}>Annuler l&apos;appel</button>
              )}
              <button type="button" className="call-modal-submit" onClick={completeCall} disabled={submittingCall}>
                {submittingCall ? "Enregistrement..." : activeCall.stoppedAt ? "Enregistrer le résultat" : "Arrêter et enregistrer"}
              </button>
            </div>
            </>}
          </section>
        </div>
      )}

      {reactivation && (
        <div className="call-modal-backdrop" role="presentation">
          <section className="reactivation-modal" role="dialog" aria-modal="true" aria-labelledby="reactivation-title">
            <p className="call-modal-eyebrow">Réactivation</p>
            <h2 id="reactivation-title">Réactiver {reactivation.parentName}</h2>
            <p className="reactivation-help">Indiquez pourquoi ce prospect doit revenir dans le parcours de contact.</p>
            <label className="call-modal-field">
              Motif obligatoire
              <textarea value={reactivationReason} onChange={(event) => setReactivationReason(event.target.value)} rows={4} placeholder="Ex. Le parent a rappelé et souhaite recevoir l&apos;invitation." />
            </label>
            <div className="call-modal-actions">
              <button type="button" className="call-modal-cancel" onClick={() => setReactivation(null)}>Annuler</button>
              <button type="button" className="call-modal-submit" onClick={submitReactivation} disabled={!reactivationReason.trim()}>Réactiver</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remainingSeconds = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "---";
  const date = new Date(dateStr);
  return (
    date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" }) +
    " " +
    date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
  );
}