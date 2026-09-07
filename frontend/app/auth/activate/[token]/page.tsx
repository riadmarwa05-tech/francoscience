"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { authApi } from "@/lib/services";
import { useI18n } from "@/lib/i18n";

export default function ActivatePage() {
  const router = useRouter();
  const params = useParams();
  const { t } = useI18n();
  const token = params.token as string;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [tokenValid, setTokenValid] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const checkToken = async () => {
      try {
        const response = await authApi.checkActivationToken(token);
        if (!cancelled) {
          setTokenValid(response.valid);
          if (!response.valid) {
            setError(t("activate_invalid_token"));
          }
        }
      } catch {
        if (!cancelled) {
          setTokenValid(false);
          setError(t("activate_invalid_token"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    checkToken();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const validateForm = (): boolean => {
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) {
      setError(t("err_email"));
      return false;
    }
    if (!password.trim() || password.length < 8) {
      setError(t("err_password_min"));
      return false;
    }
    if (password !== confirmPassword) {
      setError(t("err_password_mismatch"));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      await authApi.activateAccount({ token, email, password });
      router.push("/parent/dashboard");
    } catch (err) {
      const error = err as { message?: string; details?: Record<string, string[]> };
      const firstDetail = error.details
        ? Object.values(error.details).flat()[0]
        : undefined;
      setError(firstDetail ?? error.message ?? t("err_generic"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4">
        <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!tokenValid) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4">
        <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-100 p-10 text-center">
          <div className="mx-auto w-14 h-14 bg-red-50 rounded-full flex items-center justify-center mb-6">
            <svg className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">{t("activate_invalid_title")}</h1>
          <p className="text-slate-500 mb-8">{error ?? t("activate_invalid_desc")}</p>
          <Link
            href="/"
            className="inline-block bg-slate-900 text-white font-semibold px-6 py-3 rounded-xl hover:bg-slate-800 transition"
          >
            {t("back_home")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-slate-100 p-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-50 to-white -z-10"></div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-100 rounded-full mix-blend-multiply filter blur-2xl opacity-70"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan-100 rounded-full mix-blend-multiply filter blur-2xl opacity-70"></div>

        <div className="mx-auto w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
          <svg className="w-7 h-7 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>

        <h1 className="text-3xl font-outfit font-bold text-slate-900 mb-2">{t("activate_title")}</h1>
        <p className="text-slate-600 mb-8">{t("activate_desc")}</p>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("email")}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
              placeholder="votre@email.com"
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("password")}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
              placeholder="••••••••"
              required
              minLength={8}
              autoComplete="new-password"
            />
            <p className="text-xs text-slate-400 mt-1">{t("password_min")}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("confirm_password")}</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
              placeholder="••••••••"
              required
              minLength={8}
              autoComplete="new-password"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 bg-gradient-premium text-white rounded-2xl font-bold text-lg hover:shadow-xl hover:shadow-blue-500/30 transition shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? t("activating") : t("activate_submit")}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          {t("activate_back_to_login")}
          <Link href="/auth/login" className="text-primary hover:underline ml-1">
            {t("login")}
          </Link>
        </p>
      </div>
    </div>
  );
}