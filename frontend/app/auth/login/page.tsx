/* eslint-disable react/no-unescaped-entities */
"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/services";
import { isAdminUser } from "@/lib/auth";
import { saveSession } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [welcomeName, setWelcomeName] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const data = await authApi.login(identifier, password);
      saveSession(data.access_token, data.user);

      if (isAdminUser(data.user)) {
        router.push("/admin/dashboard");
        return;
      }

      setWelcomeName(data.user.first_name);
    } catch (err) {
      const e = err as { message?: string };
      setError(e.message ?? "Identifiants incorrects");
    } finally {
      setIsLoading(false);
    }
  };

  if (welcomeName !== null) {
    return (
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-200/50 border border-slate-100 p-10 text-center">
          <div className="mx-auto w-16 h-16 bg-gradient-premium rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20 rotate-3">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-outfit font-bold text-slate-900 mb-3">
            Bienvenue, {welcomeName} !
          </h1>
          <p className="text-slate-500 leading-relaxed mb-8">
            Vous êtes connecté(e). Votre espace personnel (suivi de l'élève, progression
            et programmes) sera disponible très prochainement. Un conseiller pédagogique
            pourra vous contacter pour activer votre accompagnement.
          </p>
          <Link
            href="/"
            className="inline-block px-8 py-3.5 bg-gradient-premium text-white rounded-full font-semibold hover:shadow-xl hover:shadow-blue-500/30 transition shadow-lg"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex items-center justify-center relative overflow-hidden px-4 py-16">
      <div className="absolute inset-0 -z-10">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] bg-sky-400/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto w-14 h-14 bg-gradient-premium rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20 mb-4 -rotate-3">
            <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-outfit font-bold text-slate-900">Connexion</h1>
          <p className="text-slate-500 mt-2">
            Accédez à votre espace FrancoScience (parent, élève ou administration).
          </p>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl shadow-slate-200/50 border border-slate-100 p-8">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-700 p-3 rounded-xl mb-6 text-sm text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                E-mail ou téléphone
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                placeholder="admin@francoscience.ma"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Mot de passe
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
                placeholder="••••••••"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-gradient-premium text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-blue-500/25 transition shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? "Connexion en cours…" : "Se connecter"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <Link href="/" className="text-sm text-slate-500 hover:text-primary transition">
              ← Retour à l'accueil
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}