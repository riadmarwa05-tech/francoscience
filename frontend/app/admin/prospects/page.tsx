"use client";

import { useEffect, useMemo, useState } from "react";
import { crmApi } from "@/lib/services";
import type { Prospect, ResultLevel } from "@/lib/types";

// Status simplifies: 4 seulement - comme demandé
type StatusValue = "pending_activation" | "invited" | "not_interested" | "active";

const LEVEL_STYLES: Record<ResultLevel, string> = {
  level_1: "score-badge level-1",
  level_2: "score-badge level-2",
  level_3: "score-badge level-3",
};

const STATUS_TABS: { value: StatusValue | "all"; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "pending_activation", label: "À contacter" },
  { value: "invited", label: "Invité" },
  { value: "active", label: "Actif" },
  { value: "not_interested", label: "Archivé" },
];

const STATUS_LABELS: Record<string, string> = {
  pending_activation: "À contacter",
  invited: "Invité",
  not_interested: "Archivé",
  active: "Actif",
};

export default function AdminInscriptionsPage() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusValue | "all">("all");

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
    let list = prospects;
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


  const handleAction = async (prospectId: number, action: string) => {
    try {
      setError(null);
      setSuccess(null);

      let newStatus: StatusValue | null = null;
      let apiCall: Promise<{ message?: string }>;

      switch (action) {
        case "send_invitation":
          newStatus = "invited";
          apiCall = crmApi.sendInvitation(prospectId, ["email"]);
          break;
        case "mark_not_interested":
          if (!window.confirm("Archiver ce prospect ?")) return;
          newStatus = "not_interested";
          apiCall = crmApi.updateStatus(prospectId, "not_interested");
          break;
        case "view_details":
          return;
        default:
          return;
      }

      const response = await apiCall;
      const message = response?.message || "Action effectuée";

      if (newStatus) {
        setProspects((prev) =>
          prev.map((p) =>
            p.id === prospectId ? { ...p, status: newStatus, global_status: newStatus } : p
          )
        );
      }

      setSuccess(message);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de l'action.");
      setTimeout(() => setError(null), 3000);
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
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542 7-4.477 0-8.268-2.943-9.542 7z" />
                        </svg>
                      </a>

                      {p.status === "pending_activation" && (
                        <>
                          <button
                            className="action-btn action-invite"
                            onClick={() => handleAction(p.id, "send_invitation")}
                            title="Envoyer invitation"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                          </button>
                          <button
                            className="action-btn action-not-interested"
                            onClick={() => handleAction(p.id, "mark_not_interested")}
                            title="Marquer non interesse"
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <circle cx="12" cy="12" r="10" />
                              <line x1="15" y1="9" x2="9" y2="15" />
                              <line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                          </button>
                        </>
                      )}

                      {p.status === "invited" && (
                        <button
                          className="action-btn action-not-interested"
                          onClick={() => handleAction(p.id, "mark_not_interested")}
                          title="Marquer non interesse"
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <circle cx="12" cy="12" r="10" />
                            <line x1="15" y1="9" x2="9" y2="15" />
                            <line x1="9" y1="9" x2="15" y2="15" />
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
    </div>
  );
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