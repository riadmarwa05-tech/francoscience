"use client";

import { useState } from "react";
import Link from "next/link";
import { destroySession, useSessionUser } from "@/lib/session";
import { isAdminUser } from "@/lib/auth";
import { LangToggle, useI18n } from "@/lib/i18n";

const NAV_LINKS = [
  { href: "#method", key: "nav_method" },
  { href: "#features", key: "nav_features" },
  { href: "#subjects", key: "nav_subjects" },
] as const;

export default function SiteHeader() {
  const user = useSessionUser();
  const isAdmin = isAdminUser(user);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-50 w-full glass border-b border-slate-200/50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2" onClick={() => setMobileOpen(false)}>
          <span className="text-2xl font-outfit font-bold">
            Franco<span className="text-gradient">Science</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 hover:text-primary transition"
            >
              {t(link.key)}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LangToggle />
          {isAdmin ? (
            <>
              <span className="text-sm font-medium text-slate-600">
                {user?.first_name}
              </span>
              <Link
                href="/admin/dashboard"
                className="text-sm font-semibold bg-gradient-premium text-white px-4 py-2 rounded-full hover:opacity-90 transition shadow-md"
              >
                {t("admin_dashboard")}
              </Link>
              <button
                onClick={destroySession}
                className="text-sm font-medium text-slate-600 hover:text-red-600 transition"
              >
                {t("logout")}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-primary transition"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
                  />
                </svg>
                {t("login")}
              </Link>
              <Link
                href="/test"
                className="inline-flex text-sm font-semibold bg-gradient-premium text-white px-4 py-2 rounded-full hover:opacity-90 transition shadow-md hover:shadow-lg"
              >
                {t("hero_cta")}
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          onClick={() => setMobileOpen((open) => !open)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition"
          aria-label="Menu"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200/60 bg-white/95 backdrop-blur">
          <div className="container mx-auto px-4 py-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <LangToggle />
            </div>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="text-sm font-medium text-slate-700 hover:text-primary transition py-1"
              >
                {t(link.key)}
              </Link>
            ))}
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              {isAdmin ? (
                <>
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center text-sm font-semibold bg-gradient-premium text-white px-4 py-2.5 rounded-full"
                  >
                    {t("admin_dashboard")}
                  </Link>
                  <button
                    onClick={() => {
                      setMobileOpen(false);
                      destroySession();
                    }}
                    className="text-sm font-medium text-red-600"
                  >
                    {t("logout")}
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/test"
                    onClick={() => setMobileOpen(false)}
                    className="flex-1 text-center text-sm font-semibold bg-gradient-premium text-white px-4 py-2.5 rounded-full"
                  >
                    {t("hero_cta")}
                  </Link>
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileOpen(false)}
                    className="text-sm font-medium text-slate-600"
                  >
                    {t("login")}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}