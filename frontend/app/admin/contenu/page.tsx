"use client";

import Link from "next/link";

const sections = [
  {
    href: "/admin/programs",
    title: "Programmes",
    desc: "Créer des programmes (semaines, leçons, contenus audio et quiz de leçon) par niveau et matière.",
    icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
    color: "#0284c7",
    bg: "#e0f2fe",
  },
  {
    href: "/admin/assessments",
    title: "Tests de positionnement",
    desc: "Rédiger les questions (QCM ou Vrai/Faux) pour chaque niveau scolaire et chaque matière.",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
    color: "#059669",
    bg: "#d1fae5",
  },
];

export default function ContenuHub() {
  return (
    <div>
      <h1 className="admin-header-title">Contenu</h1>
      <p className="admin-header-subtitle">
        Gérez ici tout ce qui concerne le contenu pédagogique : les programmes et les tests de positionnement.
      </p>

      <div className="admin-grid admin-grid-2">
        {sections.map((section) => (
          <Link key={section.href} href={section.href} className="admin-quick-link">
            <div className="flex items-start gap-4">
              <div className="admin-stat-icon-wrapper" style={{ backgroundColor: section.bg }}>
                <svg className="admin-stat-icon" style={{ color: section.color }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={section.icon} />
                </svg>
              </div>
              <div>
                <h3>{section.title}</h3>
                <p>{section.desc}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}