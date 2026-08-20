"use client";

import Link from "next/link";

const sections = [
  {
    href: "/admin/prospects",
    title: "Inscriptions",
    desc: "Parents inscrits après le test de positionnement, avec la date du test et le score par matière.",
    icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
    color: "#0284c7",
    bg: "#e0f2fe",
  },
  {
    href: "/admin/invitations",
    title: "Invitations",
    desc: "Inviter des parents et gérer l'activation des comptes des familles.",
    icon: "M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5M10 12l2.25 1.5M14 12l-2.25 1.5",
    color: "#7c3aed",
    bg: "#ede9fe",
  },
  {
    href: "/admin/offres",
    title: "Abonnements",
    desc: "Plans d'abonnement proposés aux familles : nombre d'élèves, durée et prix.",
    icon: "M3 10h18M7 15h3m-5 4h12a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
    color: "#d97706",
    bg: "#fef3c7",
  },
  {
    href: "/admin/deroulement",
    title: "Déroulement",
    desc: "Suivre les élèves inscrits et leur progression dans les programmes.",
    icon: "M13 10V3L4 14h7v7l9-11h-7z",
    color: "#059669",
    bg: "#d1fae5",
  },
];

export default function UtilisateursHub() {
  return (
    <div>
      <h1 className="admin-header-title">Utilisateurs</h1>
      <p className="admin-header-subtitle">
        Gérez ici les familles : inscriptions, invitations, abonnements et déroulement des programmes.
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