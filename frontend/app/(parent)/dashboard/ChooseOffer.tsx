"use client";

import { useState, useEffect } from "react";
import { parentApi } from "@/lib/services";

interface Plan {
  id: number;
  name_fr: string;
  description_fr?: string;
  price: number;
  duration_months: number;
}

export default function ChooseOffer({ onOfferChosen }: { onOfferChosen: () => void }) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    let isMounted = true;
    const fetchPlans = async () => {
      try {
        const res = await fetch(process.env.NEXT_PUBLIC_BACKEND_URL + "/api/v1/public/subscription-plans" || "http://localhost:8000/api/v1/public/subscription-plans");
        if (res.ok) {
           const json = await res.json();
           if (isMounted) setPlans(json.data || json);
        } else {
           if (isMounted) {
             setPlans([
               { id: 1, name_fr: "Forfait Mensuel", price: 50, duration_months: 1 },
               { id: 2, name_fr: "Forfait Trimestriel", price: 135, duration_months: 3 },
               { id: 3, name_fr: "Forfait Annuel", price: 500, duration_months: 12 },
             ]);
           }
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchPlans();
    return () => { isMounted = false; };
  }, []);

  const handleChoose = async (planId: number) => {
    setSubmitting(true);
    setError(null);
    try {
      await parentApi.chooseOffer(planId);
      onOfferChosen();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur lors de la selection de l'offre";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-4 bg-yellow-50 border border-yellow-200 rounded text-yellow-800">Chargement des offres...</div>;

  return (
    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-lg mb-8 shadow-sm">
      <h2 className="text-xl font-bold text-yellow-800 mb-2">Finalisez votre inscription</h2>
      <p className="text-yellow-700 mb-6">Pour activer l&apos;acces de vos enfants, veuillez choisir un plan d&apos;abonnement.</p>
      
      {error && <div className="mb-4 text-red-600 font-medium">{error}</div>}
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map(plan => (
          <div key={plan.id} className="bg-white p-5 rounded-lg border border-yellow-200 shadow-sm hover:shadow transition-shadow flex flex-col">
            <h3 className="font-bold text-lg text-gray-900">{plan.name_fr}</h3>
            <p className="text-3xl font-bold text-blue-600 my-4">{plan.price} MAD</p>
<p className="text-sm text-gray-500 mb-6 flex-1">
              Acces illimite pour {plan.duration_months} mois.
            </p>
            <button 
              onClick={() => handleChoose(plan.id)}
              disabled={submitting}
              className="w-full bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-2 px-4 rounded transition-colors disabled:opacity-50"
            >
              {submitting ? "Traitement..." : "Choisir ce plan"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
