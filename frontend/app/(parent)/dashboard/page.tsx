"use client";

import { useEffect, useState } from "react";
import { parentApi } from "@/lib/services";
import type { ParentDashboardData } from "@/lib/types";

import ChooseOffer from './ChooseOffer';

export default function ParentDashboard() {
  
  const [data, setData] = useState<ParentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async (isInitial = false) => {
    try {
      if (!isInitial) setLoading(true);
      const res = await parentApi.getDashboard();
      setData(res.data);
      setError(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur de chargement";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch, state is already loading=true
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchDashboard(true).catch(console.error);
  
  }, []);

  const handleRegenerateCode = async (studentId: number) => {
    if (!confirm("Voulez-vous vraiment generer un nouveau code d'acces pour cet enfant ? L'ancien code ne fonctionnera plus.")) return;
    try {
      await parentApi.regenerateStudentCode(studentId);
      await fetchDashboard();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur lors de la g�n�ration du code";
      alert(msg);
    }
  };

  if (loading) return <div className="text-center py-10">Chargement...</div>;
  if (error) return <div className="text-red-500 text-center py-10">{error}</div>;
  if (!data) return null;

  return (
    <div className="space-y-8">
      {data.parent_profile.status === 'pending_offer' && <ChooseOffer onOfferChosen={fetchDashboard} />}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Bienvenue, {data.user.first_name} {data.user.last_name}
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Gerez l&apos;abonnement et le suivi de vos enfants depuis cet espace.
        </p>
      </div>

      <div className="bg-white shadow sm:rounded-lg overflow-hidden border border-gray-200">
        <div className="px-4 py-5 sm:px-6 flex justify-between items-center bg-gray-50 border-b border-gray-200">
          <div>
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Profil & Abonnement
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-gray-500">
              Details de votre compte parent.
            </p>
          </div>
          <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
            data.parent_profile.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
          }`}>
            Status: {data.parent_profile.status}
          </span>
        </div>
        <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
          <dl className="sm:divide-y sm:divide-gray-200">
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 hover:bg-gray-50">
              <dt className="text-sm font-medium text-gray-500">Email</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{data.user.email}</dd>
            </div>
            <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6 hover:bg-gray-50">
              <dt className="text-sm font-medium text-gray-500">Telephone</dt>
              <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{data.user.phone || "-"}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900">Vos Enfants</h2>
        {data.students.length === 0 ? (
          <p className="text-gray-500">Aucun enfant n&apos;est pas rattache a votre compte.</p>
        ) : (
          <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
            {data.students.map(student => (
              <div key={student.id} className="bg-white shadow rounded-lg border border-gray-200 flex flex-col h-full">
                <div className="px-4 py-5 sm:p-6 flex-1">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-2">
                    {student.first_name} {student.last_name}
                  </h3>
                  
                  <div className="mt-4">
                    <p className="text-sm text-gray-500 font-medium mb-1">Code d&apos;acces pour l&apos;eleve :</p>
                    <div className="flex items-center space-x-3">
                      <code className="px-3 py-1 bg-gray-100 text-blue-600 font-mono rounded text-lg border border-gray-200">
                        {student.access_code || "Non genere"}
                      </code>
                      <button 
                        onClick={() => handleRegenerateCode(student.id)}
                        className="text-sm text-blue-600 hover:text-blue-800 underline transition-colors"
                      >
                        Nouveau code
                      </button>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      L&apos;enfant utilisera ce code pour se connecter a son espace de cours.
                    </p>
                  </div>

                  <div className="mt-6">
                    <p className="text-sm font-medium text-gray-900 mb-3 border-b pb-2">Resultats des evaluations</p>
                    {student.placement_attempts && student.placement_attempts.length > 0 ? (
                      <ul className="space-y-3">
                        {student.placement_attempts.map(attempt => (
                          <li key={attempt.id} className="text-sm bg-gray-50 p-3 rounded border border-gray-100">
                            <div className="font-medium text-gray-800">{attempt.assessment.title_fr}</div>
                            <div className="text-gray-600 flex justify-between mt-1">
                              <span>Score : <span className="font-semibold">{attempt.score_percent}%</span></span>
                              <span className="text-blue-600">{attempt.result_level}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500 italic">Aucune �valuation pass�e pour le moment.</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
