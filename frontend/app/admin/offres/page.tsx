/* eslint-disable react/no-unescaped-entities */
"use client";

import { useEffect, useState } from "react";
import { useConfirm } from "@/app/components/ConfirmModal";
import { subscriptionPlanApi, type SubscriptionPlan } from "@/lib/services";

interface PlanDraft {
  code: string;
  name_fr: string;
  name_ar: string;
  max_students: number;
  duration_days: number;
  price_amount: number;
  is_active: boolean;
}

const EMPTY_PLAN: PlanDraft = {
  code: "",
  name_fr: "",
  name_ar: "",
  max_students: 1,
  duration_days: 30,
  price_amount: 0,
  is_active: true,
};

export default function OffresPlansPage() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [draft, setDraft] = useState<PlanDraft>(EMPTY_PLAN);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const { confirm } = useConfirm();

  const load = () => {
    setLoading(true);
    subscriptionPlanApi
      .list()
      .then((res) => setPlans(res))
      .catch(() => setError("Impossible de charger les offres."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let cancelled = false;
    subscriptionPlanApi
      .list()
      .then((res) => {
        if (!cancelled) setPlans(res);
      })
      .catch(() => {
        if (!cancelled) setError("Impossible de charger les offres.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const updateDraft = (patch: Partial<PlanDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    setActionError(null);
  };

  const startEdit = (plan: SubscriptionPlan) => {
    setEditingId(plan.id);
    setDraft({
      code: plan.code,
      name_fr: plan.name_fr,
      name_ar: plan.name_ar,
      max_students: plan.max_students,
      duration_days: plan.duration_days,
      price_amount: Number(plan.price_amount),
      is_active: plan.is_active,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setDraft(EMPTY_PLAN);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionError(null);

    if (!draft.code.trim() || !draft.name_fr.trim() || !draft.name_ar.trim()) {
      setActionError("Renseignez le code et les noms (FR / AR) de l'offre.");
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await subscriptionPlanApi.update(editingId, draft);
      } else {
        await subscriptionPlanApi.create(draft);
      }
      resetForm();
      load();
    } catch (err) {
      const e = err as { message?: string };
      setActionError(e.message ?? "Erreur lors de l'enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (plan: SubscriptionPlan) => {
    const ok = await confirm(`Supprimer l'offre « ${plan.name_fr} » ?`);
    if (!ok) return;
    try {
      await subscriptionPlanApi.destroy(plan.id);
      load();
    } catch (err) {
      const e = err as { message?: string };
      setActionError(e.message ?? "Erreur lors de la suppression.");
    }
  };

  const inputClass =
    "w-full px-3 py-2 rounded-lg border border-slate-200 focus:ring-1 focus:ring-primary outline-none transition";

  return (
    <div>
      <div className="admin-header-row">
        <div>
          <h1 className="admin-header-title">Offres & Abonnements</h1>
          <p className="admin-header-subtitle">
            {plans.length} offre(s) · nombre d'élèves, durée et prix par offre.
          </p>
        </div>
        {editingId && (
          <button onClick={resetForm} className="admin-btn-outline">
            Nouvelle offre
          </button>
        )}
      </div>

      {actionError && <div className="admin-alert mb-6">{actionError}</div>}
      {error && <div className="admin-alert mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="admin-card p-6 space-y-5 mb-8">
        <h2 className="admin-card-title">{editingId ? "Modifier l'offre" : "Ajouter une offre"}</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="admin-form-label">Code *</label>
            <input
              type="text"
              value={draft.code}
              onChange={(e) => updateDraft({ code: e.target.value })}
              className={inputClass}
              placeholder="Ex : FAMILY-1"
            />
          </div>
          <div>
            <label className="admin-form-label">Nom (FR) *</label>
            <input
              type="text"
              value={draft.name_fr}
              onChange={(e) => updateDraft({ name_fr: e.target.value })}
              className={inputClass}
              placeholder="Ex : Famille 1 élève"
            />
          </div>
          <div>
            <label className="admin-form-label">Nom (AR) *</label>
            <input
              type="text"
              value={draft.name_ar}
              onChange={(e) => updateDraft({ name_ar: e.target.value })}
              className={inputClass}
              dir="rtl"
            />
          </div>
          <div>
            <label className="admin-form-label">Nb max d'élèves</label>
            <input
              type="number"
              min={1}
              value={draft.max_students}
              onChange={(e) => updateDraft({ max_students: Math.max(1, parseInt(e.target.value) || 1) })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="admin-form-label">Durée (jours)</label>
            <input
              type="number"
              min={1}
              value={draft.duration_days}
              onChange={(e) => updateDraft({ duration_days: Math.max(1, parseInt(e.target.value) || 1) })}
              className={inputClass}
            />
          </div>
          <div>
            <label className="admin-form-label">Prix (MAD)</label>
            <input
              type="number"
              min={0}
              step="0.01"
              value={draft.price_amount}
              onChange={(e) => updateDraft({ price_amount: Math.max(0, parseFloat(e.target.value) || 0) })}
              className={inputClass}
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={draft.is_active}
            onChange={(e) => updateDraft({ is_active: e.target.checked })}
            className="w-4 h-4 text-primary"
          />
          Offre active
        </label>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 bg-gradient-premium text-white rounded-xl font-semibold hover:opacity-90 transition disabled:opacity-60"
        >
          {saving ? "Enregistrement…" : editingId ? "Mettre à jour" : "Créer l'offre"}
        </button>
      </form>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Code</th>
              <th>Nom</th>
              <th>Élèves</th>
              <th>Durée</th>
              <th>Prix</th>
              <th>Statut</th>
              <th className="text-end">Actions</th>
            </tr>
          </thead>
          <tbody>
            {plans.map((plan) => (
              <tr key={plan.id}>
                <td className="font-semibold">{plan.code}</td>
                <td>{plan.name_fr}</td>
                <td>{plan.max_students}</td>
                <td>{plan.duration_days} j</td>
                <td>{plan.price_amount} {plan.currency_code}</td>
                <td>
                  <span className={`admin-badge ${plan.is_active ? "success" : ""}`}>
                    {plan.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="text-end">
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => startEdit(plan)}
                      className="px-3 py-1.5 text-xs font-semibold bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(plan)}
                      className="px-3 py-1.5 text-xs font-semibold bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition"
                    >
                      Suppr.
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {plans.length === 0 && !loading && (
              <tr>
                <td colSpan={7} className="text-center text-slate-400 py-8">
                  Aucune offre pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}