/* eslint-disable react/no-unescaped-entities */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import "../../admin/admin.css";
import { crmApi } from "@/lib/services";
import type { Prospect, ResultLevel } from "@/lib/types";

type StatusFilter = "all" | "pending_activation" | "active" | "invited";

const LEVEL_STYLES: Record<ResultLevel, string> = {
  level_1: "admin-badge warning",
  level_2: "admin-badge",
  level_3: "admin-badge success",
};

const STATUS_LABELS: Record<string, string> = {
  invited: "Invité",
  pending_activation: "À contacter",
  active: "Confirmé",
  suspended: "Suspendu",
  archived: "Archivé",
};

const STATUS_STYLES: Record<string, string> = {
  invited: "admin-badge",
  pending_activation: "admin-badge warning",
  active: "admin-badge success",
  suspended: "admin-badge",
  archived: "admin-badge",
};

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "pending_activation", label: "À contacter" },
  { key: "all", label: "Tous" },
  { key: "active", label: "Confirmés" },
  { key: "invited", label: "Invités" },
];

export default function AdminInscriptionsPage() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("pending_activation");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadProspects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await crmApi.prospects();
      setProspects(response.data);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Impossible de charger les inscriptions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    crmApi
      .prospects()
      .then((response) => {
        if (!cancelled) setProspects(response.data);
      })
      .catch((err: { message?: string }) => {
        if (!cancelled) setError(err.message ?? "Impossible de charger les inscriptions.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    let list = prospects;
    if (filter !== "all") {
      list = list.filter((p) => p.status === filter);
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
  }, [prospects, filter, search]);

  const updateStatus = async (id: number, status: string) => {
    try {
      await crmApi.updateStatus(id, status);
      setProspects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      if (filter === "pending_activation" && status === "active") {
        loadProspects();
      }
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Erreur lors de la mise à jour.");
    }
  };

  const pendingCount = useMemo(
    () => prospects.filter((p) => p.status === "pending_activation").length,
    [prospects],
  );

  return (
    <div>
      <div className="admin-header-row">
        <div>
          <h1 className="admin-header-title">Inscriptions</h1>
          <p className="admin-header-subtitle">
            Parents inscrits après le test de positionnement, avec la date du test et le score par matière.
          </p>
        </div>
        {pendingCount > 0 && (
          <span className="admin-badge warning">{pendingCount} à contacter</span>
        )}
      </div>

      <div className="admin-card" style={{ padding: "1rem 1.5rem" }}>
        <div className="admin-toolbar">
          <div className="admin-filter-tabs">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                className={`admin-filter-tab ${filter === f.key ? "active" : ""}`}
                onClick={() => setFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div className="admin-search">
            <svg className="admin-search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              placeholder="Rechercher un parent, un élève…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="admin-alert" style={{ marginBottom: "1rem" }}>
          {error}
        </div>
      )}

      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Parent</th>
                <th>Élève</th>
                <th>Date d'inscription</th>
                <th>Contact</th>
                <th>Statut</th>
                <th>Date du test</th>
                <th>Score</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "2.5rem" }}>
                    <span className="admin-loading-spinner" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: "2.5rem", color: "var(--admin-text-muted)" }}>
                    Aucune inscription ne correspond à votre recherche.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.parent_name}</td>
                    <td>{p.student_name ?? "—"}</td>
                    <td style={{ fontSize: "0.875rem", color: "var(--admin-text-muted)" }}>
                      {p.created_at}
                    </td>
                    <td>
                      {p.phone && (
                        <div style={{ marginBottom: "4px" }}>
                          <a href={`tel:${p.phone}`} style={{ color: "var(--admin-primary)" }}>
                            {p.phone}
                          </a>
                        </div>
                      )}
                      {p.email && (
                        <div style={{ fontSize: "0.75rem", color: "var(--admin-text-muted)" }}>
                          {p.email}
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={STATUS_STYLES[p.status] ?? "admin-badge"}>
                        {STATUS_LABELS[p.status] ?? p.status}
                      </span>
                    </td>
                    <td style={{ fontSize: "0.875rem", color: "var(--admin-text-muted)" }}>
                      {p.attempt_date ?? "—"}
                    </td>
                    <td>
                      {p.score_percent != null ? (
                        <span className={LEVEL_STYLES[p.result_level ?? "level_1"]}>
                          {Math.round(p.score_percent)}%
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                        {p.status !== "active" && (
                          <button
                            className="admin-btn"
                            style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem" }}
                            onClick={() => updateStatus(p.id, "active")}
                          >
                            Confirmer
                          </button>
                        )}
                        {p.status === "active" && (
                          <button
                            className="admin-btn admin-btn-outline"
                            style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem" }}
                            onClick={() => updateStatus(p.id, "pending_activation")}
                          >
                            En attente
                          </button>
                        )}
                        <Link
                          href={`/admin/prospects/${p.id}`}
                          className="admin-btn admin-btn-outline"
                          style={{ padding: "0.375rem 0.75rem", fontSize: "0.75rem", textDecoration: "none" }}
                        >
                          Voir résultat →
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}