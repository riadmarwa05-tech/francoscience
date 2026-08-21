"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import "./admin.css";
import { authApi } from "@/lib/services";
import { getAuthToken } from "@/lib/auth";
import { destroySession, useSessionUser } from "@/lib/session";
import { useI18n, type TKey } from "@/lib/i18n";
import { ConfirmProvider } from "@/app/components/ConfirmModal";

type SectionKey = "contenu" | "utilisateurs" | "offres";

interface NavItem {
  href: string;
  labelKey: TKey;
  icon: string;
}

interface Section {
  key: SectionKey;
  labelKey: TKey;
  subtitleKey: TKey;
  mainIcon: string;
  matchPrefixes: string[];
  items: NavItem[];
}

const SECTIONS: Section[] = [
  {
    key: "contenu",
    labelKey: "admin_contenu",
    subtitleKey: "admin_sub_contenu",
    mainIcon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
    matchPrefixes: ["/admin/contenu", "/admin/programs", "/admin/assessments"],
    items: [
      {
        href: "/admin/assessments",
        labelKey: "admin_nav_test_positionnement",
        icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
      },
      {
        href: "/admin/programs",
        labelKey: "admin_programs",
        icon: "M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10",
      },
    ],
  },
  {
    key: "utilisateurs",
    labelKey: "admin_utilisateurs",
    subtitleKey: "admin_sub_utilisateurs",
    mainIcon: "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
    matchPrefixes: ["/admin/utilisateurs", "/admin/prospects", "/admin/invitations", "/admin/deroulement", "/admin/resultats"],
    items: [
      {
        href: "/admin/prospects",
        labelKey: "admin_nav_inscriptions",
        icon: "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
      },
      {
        href: "/admin/invitations",
        labelKey: "admin_nav_invitations",
        icon: "M3 19v-8.93a2 2 0 01.89-1.664l7-4.666a2 2 0 012.22 0l7 4.666A2 2 0 0121 10.07V19M3 19a2 2 0 002 2h14a2 2 0 002-2M3 19l6.75-4.5M21 19l-6.75-4.5M3 10l6.75 4.5M21 10l-6.75 4.5M10 12l2.25 1.5M14 12l-2.25 1.5",
      },
      {
        href: "/admin/offres",
        labelKey: "admin_nav_abonnements",
        icon: "M3 10h18M7 15h3m-5 4h12a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
      },
      {
        href: "/admin/deroulement",
        labelKey: "admin_nav_deroulement",
        icon: "M13 10V3L4 14h7v7l9-11h-7z",
      },
    ],
  },
  {
    key: "offres",
    labelKey: "admin_offres",
    subtitleKey: "admin_sub_offres",
    mainIcon: "M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z",
    matchPrefixes: ["/admin/offres"],
    items: [
      {
        href: "/admin/offres",
        labelKey: "admin_nav_plans",
        icon: "M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z",
      },
    ],
  },
];

function isPathInSection(pathname: string, section: Section): boolean {
  return section.matchPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/"));
}

function isItemActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(href + "/");
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useSessionUser();
  const { t } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!getAuthToken()) {
      router.replace("/auth/login");
    }
  }, [router]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore network errors: the local session is cleared anyway.
    } finally {
      destroySession();
      router.push("/auth/login");
    }
  };

  const activeSection = useMemo(
    () => SECTIONS.find((section) => isPathInSection(pathname, section)) ?? SECTIONS[0],
    [pathname],
  );

  const initials = "A";

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <div className="admin-header-main">
          <Link href={activeSection.key === "contenu" ? "/admin/contenu" : activeSection.key === "utilisateurs" ? "/admin/utilisateurs" : "/admin/offres"} className="admin-brand-block">
            <span className="admin-brand">FrancoScience</span>
            <span className="admin-brand-subtitle">{t(activeSection.subtitleKey)}</span>
          </Link>

          <nav className="admin-main-nav">
            {SECTIONS.map((section) => (
              <Link
                key={section.key}
                href={section.matchPrefixes[0]}
                className={`admin-main-nav-item ${activeSection.key === section.key ? "active" : ""}`}
              >
                <svg className="admin-nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={section.mainIcon} />
                </svg>
                <span>{t(section.labelKey)}</span>
              </Link>
            ))}
          </nav>

          <div className="admin-header-actions">
            {user && (
              <div className="admin-header-profile">
                <div className="admin-header-identity">
                  <div className="admin-header-avatar">{initials}</div>
                  <div className="admin-header-profile-info">
                    <span className="admin-header-user-name">
                      {user.first_name} {user.last_name ?? ""}
                    </span>
                    <span className="admin-header-user-role">{t("admin_role_admin")}</span>
                  </div>
                </div>
                <button className="admin-header-logout" onClick={handleLogout}>
                  <svg className="admin-nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  <span>{t("logout")}</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="admin-sub-bar">
          <nav className="admin-sub-nav">
            {activeSection.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-sub-nav-item ${isItemActive(pathname, item.href) ? "active" : ""}`}
              >
                <svg className="admin-nav-icon admin-nav-icon-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={item.icon} />
                </svg>
                <span>{t(item.labelKey)}</span>
              </Link>
            ))}
          </nav>

          <button
            className="admin-drawer-toggle"
            onClick={() => setDrawerOpen(true)}
            title={t("admin_menu_title")}
          >
            <svg className="admin-nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </header>

      <main className="admin-main">
        <ConfirmProvider>{children}</ConfirmProvider>
      </main>

      {drawerOpen && (
        <div className="admin-drawer-overlay" onClick={() => setDrawerOpen(false)}>
          <aside className="admin-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="admin-drawer-header">
              <span className="admin-brand">FrancoScience</span>
              <button className="admin-drawer-close" onClick={() => setDrawerOpen(false)}>
                <svg className="admin-nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="admin-drawer-body">
              <p className="admin-drawer-section-title">{t("admin_menu_title")}</p>
              {SECTIONS.map((section) => (
                <div key={section.key} className="admin-drawer-group">
                  <Link
                    href={section.matchPrefixes[0]}
                    className={`admin-drawer-parent ${isItemActive(pathname, section.matchPrefixes[0]) ? "active" : ""}`}
                    onClick={() => setDrawerOpen(false)}
                  >
                    <svg className="admin-nav-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={section.mainIcon} />
                    </svg>
                    <span>{t(section.labelKey)}</span>
                  </Link>
                  <div className="admin-drawer-children">
                    {section.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`admin-drawer-child ${isItemActive(pathname, item.href) ? "active" : ""}`}
                        onClick={() => setDrawerOpen(false)}
                      >
                        <svg className="admin-nav-icon admin-nav-icon-sm" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={item.icon} />
                        </svg>
                        <span>{t(item.labelKey)}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}