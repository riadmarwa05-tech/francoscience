"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { persistSession } from "@/lib/auth";
import { authApi } from "@/lib/services";

export default function ActivateAccountPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    authApi.checkActivationToken(params.token)
      .then((response) => {
        if (!response.valid) {
          setError("Ce lien d'activation est invalide ou expiré.");
          return;
        }
        if (response.email) setEmail(response.email);
      })
      .catch(() => setError("Impossible de vérifier ce lien d'activation."))
      .finally(() => setLoading(false));
  }, [params.token]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (password !== passwordConfirmation) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await authApi.activateAccount({
        token: params.token,
        email,
        password,
        password_confirmation: passwordConfirmation,
      });
      persistSession(response.access_token, response.user);
      router.push(response.redirect || "/auth/login");
    } catch (cause) {
      const responseError = cause as { message?: string };
      setError(responseError.message || "Activation impossible.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <main className="mx-auto max-w-lg p-8">Vérification du lien...</main>;

  return (
    <main className="mx-auto max-w-lg p-8">
      <h1 className="mb-2 text-3xl font-bold">Activer votre compte</h1>
      <p className="mb-8 text-slate-600">Définissez votre mot de passe pour accéder à votre espace parent.</p>
      {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {!error && (
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Email</span>
            <input className="w-full rounded-lg border p-3" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Mot de passe</span>
            <input className="w-full rounded-lg border p-3" type="password" value={password} onChange={(event) => setPassword(event.target.value)} minLength={8} required />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Confirmer le mot de passe</span>
            <input className="w-full rounded-lg border p-3" type="password" value={passwordConfirmation} onChange={(event) => setPasswordConfirmation(event.target.value)} minLength={8} required />
          </label>
          <button className="w-full rounded-lg bg-primary p-3 font-semibold text-white disabled:opacity-50" type="submit" disabled={submitting}>
            {submitting ? "Activation..." : "Activer mon compte"}
          </button>
        </form>
      )}
    </main>
  );
}