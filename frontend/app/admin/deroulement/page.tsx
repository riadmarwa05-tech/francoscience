"use client";

import { useEffect, useState } from "react";
import "../../admin/admin.css";
import { enrollmentApi, type EnrollmentRow } from "@/lib/services";

const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  active: "Actif",
  completed: "Terminé",
  paused: "En pause",
  expired: "Expiré",
  cancelled: "Annulé",
};

const STATUS_STYLES: Record<string, string> = {
  pending: "admin-badge",
  active: "admin-badge success",
  completed: "admin-badge",
  paused: "admin-badge warning",
  expired: "admin-badge",
  cancelled: "admin-badge",
};

export default function AdminDeroulementPage() {
  const [rows, setRows] = useState<EnrollmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    enrollmentApi
      .list()
      .then((res) => {
        if (!cancelled) setRows(res.data);
      })
      .catch((err: { message?: string }) => {
        if (!cancelled) setError(err.message ?? "Impossible de charger le déroulement.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <div className="admin-header-row">
        <div>
          <h1 className="admin-header-title">Déroulement</h1>
          <p className="admin-header-subtitle">
            Suivez les élèves inscrits et leur progression dans les programmes.
          </p>
        </div>
        <span className="admin-badge success">{rows.length} inscription(s)</span>
      </div>

      {error && <div className="admin-alert mb-6">{error}</div>}

      <div className="admin-card" style={{ padding: 0 }}>
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Élève</th>
                <th>Parent</th>
                <th>Programme</th>
                <th>Statut</th>
                <th>Début</th>
                <th>Progression</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem" }}>
                    <span className="admin-loading-spinner" />
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: "center", padding: "2.5rem", color: "var(--admin-text-muted)" }}>
                    Aucune inscription active pour le moment. Elles apparaîtront ici une fois les familles inscrites aux programmes.
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const percent =
                    row.lessons_total > 0
                      ? Math.round((row.lessons_completed / row.lessons_total) * 100)
                      : 0;
                  return (
                    <tr key={row.id}>
                      <td style={{ fontWeight: 600 }}>{row.student_name ?? "—"}</td>
                      <td>
                        <div>{row.parent_name ?? "—"}</div>
                        {row.parent_phone && (
                          <div style={{ fontSize: "0.75rem", color: "var(--admin-text-muted)" }}>
                            {row.parent_phone}
                          </div>
                        )}
                        {row.parent_email && (
                          <div style={{ fontSize: "0.75rem", color: "var(--admin-text-muted)" }}>
                            {row.parent_email}
                          </div>
                        )}
                      </td>
                      <td>
                        <div>{row.program_name ?? "—"}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--admin-text-muted)" }}>
                          {row.grade_level ?? "—"} · {row.subject ?? "—"}
                        </div>
                      </td>
                      <td>
                        <span className={STATUS_STYLES[row.status] ?? "admin-badge"}>
                          {STATUS_LABELS[row.status] ?? row.status}
                        </span>
                      </td>
                      <td style={{ fontSize: "0.875rem", color: "var(--admin-text-muted)" }}>
                        {row.started_at ?? "—"}
                      </td>
                      <td style={{ minWidth: "180px" }}>
                        <div className="flex items-center gap-2">
                          <div style={{ flex: 1, height: "8px", borderRadius: "9999px", background: "var(--admin-bg)", overflow: "hidden" }}>
                            <div
                              style={{
                                height: "100%",
                                width: `${percent}%`,
                                borderRadius: "9999px",
                                background: "linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)",
                              }}
                            />
                          </div>
                          <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--admin-text-main)" }}>
                            {row.lessons_completed}/{row.lessons_total}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}