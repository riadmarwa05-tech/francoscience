/* eslint-disable react/no-unescaped-entities */
"use client";

import { useEffect, useState } from "react";
import { crmApi } from "@/lib/services";

export default function AdminDashboard() {
  const [pendingCount, setPendingCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    crmApi
      .prospects()
      .then((res) => {
        if (!cancelled) {
          setPendingCount(res.data.filter((p) => p.status === "pending_activation").length);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = [
    {
      label: "Prospects à contacter",
      value: pendingCount != null ? String(pendingCount) : "—",
      color: "#0284c7",
      bg: "#e0f2fe",
      icon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    },
    {
      label: "Tests de positionnement",
      value: "1",
      color: "#059669",
      bg: "#d1fae5",
      icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      label: "Programmes",
      value: "—",
      color: "#d97706",
      bg: "#fef3c7",
      icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
    },
    {
      label: "Nouveaux comptes",
      value: "—",
      color: "#7c3aed",
      bg: "#ede9fe",
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    },
  ];

  const quickLinks = [
    {
      label: "Appeler les prospects",
      href: "/admin/prospects",
      desc: "Parents inscrits après le test, avec leur score de positionnement.",
    },
    {
      label: "Gérer les programmes",
      href: "/admin/programs",
      desc: "Créer et publier des programmes de français scientifique.",
    },
    {
      label: "Créer un test",
      href: "/admin/assessments",
      desc: "Construire un test de positionnement avec questions et options.",
    },
  ];

  return (
    <div>
      <h1 className="admin-header-title">Tableau de Bord</h1>
      <p className="admin-header-subtitle">
        Bienvenue dans l'espace d'administration FrancoScience.
      </p>

      <div className="admin-grid admin-grid-4">
        {stats.map((stat) => (
          <div key={stat.label} className="admin-stat-card">
            <div className="admin-stat-icon-wrapper" style={{ backgroundColor: stat.bg }}>
              <svg className="admin-stat-icon" style={{ color: stat.color }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={stat.icon} />
              </svg>
            </div>
            <div>
              <p className="admin-stat-value">{stat.value}</p>
              <p className="admin-stat-label">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="admin-card-title">Accès Rapide</h2>
      <div className="admin-grid admin-grid-2">
        {quickLinks.map((link) => (
          <a key={link.href} href={link.href} className="admin-quick-link">
            <h3>{link.label}</h3>
            <p>{link.desc}</p>
          </a>
        ))}
      </div>
    </div>
  );
}