/* eslint-disable react/no-unescaped-entities */
"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    parent_first_name: '',
    parent_last_name: '',
    phone: '',
    email: '',
    student_first_name: '',
    student_last_name: '',
    password: '',
  });
  
  const [testResult, setTestResult] = useState<{score: number, level: string} | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Simulate getting test result from local storage if they just took the test
    const savedResult = localStorage.getItem('last_test_result');
    if (savedResult) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setTestResult(JSON.parse(savedResult));
    } else {
      // Mock result if none found for testing purposes
      setTestResult({ score: 75, level: 'level_2' });
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (!formData.phone && !formData.email) {
      setError("Veuillez fournir un email ou un numéro de téléphone.");
      setIsLoading(false);
      return;
    }

    try {
      const payload = {
        first_name: formData.parent_first_name,
        last_name: formData.parent_last_name,
        phone: formData.phone,
        email: formData.email,
        password: formData.password,
        role: 'parent',
        student_first_name: formData.student_first_name,
        student_last_name: formData.student_last_name,
        score_percent: testResult?.score,
        result_level: testResult?.level,
      };

      const res = await fetch('http://localhost:8000/api/v1/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.removeItem('last_test_result'); // Clear test result
        router.push('/thank-you');
      } else {
        setError(data.message || 'Erreur lors de la création du compte. Vérifiez vos informations.');
      }
    } catch (err) {
      console.error(err);
      setError('Erreur de connexion au serveur');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Inscription</h1>
          <p className="text-slate-500">
            Enregistrez les résultats de votre enfant et soyez recontacté par notre équipe.
          </p>
        </div>

        {testResult && (
          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-xl mb-6 flex justify-between items-center">
            <div>
              <p className="text-sm font-semibold">Test complété avec succès !</p>
              <p className="text-xs opacity-80">Score: {testResult.score}%</p>
            </div>
            <div className="bg-white p-2 rounded-lg font-bold text-emerald-600 shadow-sm text-sm">
              {testResult.level === 'level_1' ? 'Débutant' : testResult.level === 'level_2' ? 'Intermédiaire' : 'Avancé'}
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-700 p-3 rounded-xl mb-6 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prénom du parent</label>
              <input type="text" name="parent_first_name" required onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nom du parent</label>
              <input type="text" name="parent_last_name" required onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prénom de l'élève</label>
              <input type="text" name="student_first_name" required onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Nom de l'élève</label>
              <input type="text" name="student_last_name" required onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input type="email" name="email" onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Optionnel si téléphone fourni" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
            <input type="tel" name="phone" onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" placeholder="Optionnel si email fourni" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
            <input type="password" name="password" required minLength={8} onChange={handleChange} className="w-full px-4 py-2 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition duration-200 shadow-md mt-6"
          >
            {isLoading ? 'Enregistrement...' : 'Valider mon inscription'}
          </button>
        </form>
      </div>
    </div>
  );
}
