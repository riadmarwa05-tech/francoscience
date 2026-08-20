"use client";

import { useEffect, useMemo, useState } from "react";
import "../../admin/admin.css";
import { crmApi } from "@/lib/services";
import { LEVEL_LABELS } from "@/lib/types";
import type { Prospect, ResultLevel } from "@/lib/types";

const LEVEL_STYLES: Record<ResultLevel, string> = {
  level_1: "admin-badge warning",
  level_2: "admin-badge",
  level_3: "admin-badge success",
};

export default function AdminResultatsPage() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    crmApi
      .prospects()
      .then((response) => {
        if (!cancelled) setProspects(response.data);
      })
      .catch((err: { message?: string }) => {
        if (!cancelled) setError(err.message ?? "Impossible de charger les résultats.");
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
    
    // Filter out users without score
    list = list.filter(p => p.score_percent !== null);

    if (filterLevel !== "all") {
      list = list.filter((p) => p.result_level === filterLevel);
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
  }, [prospects, filterLevel, search]);

  return (
    <div>
      <div className="admin-header-row">
        <div>
          <h1 className="admin-header-title">Résultats des Tests</h1>
          <p className="admin-header-subtitle">
            Consultez les scores et les niveaux de tous les participants au test de positionnement.
          </p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="admin-card" style={{ padding: "1rem 1.5rem" }}>
        <div className="admin-toolbar flex-wrap">
          <div className="admin-filter-tabs">
            <button className={`admin-filter-tab ${filterLevel === "all" ? "active" : ""}`} onClick={() => setFilterLevel("all")}>Tous les niveaux</button>
            <button className={`admin-filter-tab ${filterLevel === "level_1" ? "active" : ""}`} onClick={() => setFilterLevel("level_1")}>{LEVEL_LABELS.level_1}</button>
            <button className={`admin-filter-tab ${filterLevel === "level_2" ? "active" : ""}`} onClick={() => setFilterLevel("level_2")}>{LEVEL_LABELS.level_2}</button>
            <button className={`admin-filter-tab ${filterLevel === "level_3" ? "active" : ""}`} onClick={() => setFilterLevel("level_3")}>{LEVEL_LABELS.level_3}</button>
          </div>
          <div className="admin-search ml-auto">
            <svg className="admin-search-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="search"
              placeholder="Rechercher (nom, email)…"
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
                <th>Contact</th>
                <th>Date du test</th>
                <th>Score</th>
                <th>Niveau</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem" }}>
                    <span className="admin-loading-spinner" />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "var(--admin-text-muted)" }}>
                    Aucun résultat trouvé.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.parent_name}</td>
                    <td>{p.student_name ?? "—"}</td>
                    <td>
                      {p.email && <div style={{ fontSize: "0.875rem" }}>{p.email}</div>}
                      {p.phone && <div style={{ fontSize: "0.75rem", color: "var(--admin-text-muted)" }}>{p.phone}</div>}
                    </td>
                    <td style={{ fontSize: "0.875rem", color: "var(--admin-text-muted)" }}>
                      {p.created_at}
                    </td>
                    <td>
                      {p.score_percent != null ? (
                        <div className="flex items-center gap-2">
                          <strong style={{ fontSize: "1.125rem", color: "var(--admin-text-main)" }}>
                            {Math.round(p.score_percent)}%
                          </strong>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      {p.result_level && (
                        <span className={LEVEL_STYLES[p.result_level] ?? "admin-badge"}>
                          {LEVEL_LABELS[p.result_level]}
                        </span>
                      )}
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
