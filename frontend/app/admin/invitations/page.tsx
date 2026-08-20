/* eslint-disable react/no-unescaped-entities */
"use client";
import React, { useState } from 'react';
import api from '@/lib/axios';

export default function AdminInvitationsPage() {
  const [loading, setLoading] = useState(false);
  const [invitationLink, setInvitationLink] = useState('');
  
  const [formData, setFormData] = useState({
    role: 'parent',
    first_name: '',
    email: '',
    phone: '',
  });

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setInvitationLink('');
      
      const response = await api.post('/api/v1/admin/invitations', formData);
      setInvitationLink(response.data.link);
      alert('Invitation générée !');
      
      setFormData({ ...formData, first_name: '', email: '', phone: '' });
    } catch (error: unknown) {
      console.error(error);
      const axiosError = error as { response?: { data?: { message?: string } } };
      alert(axiosError.response?.data?.message || 'Erreur lors de la création de l\'invitation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-3xl font-outfit font-bold text-slate-900 mb-8">Invitations Utilisateurs</h1>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
          <h2 className="text-xl font-semibold mb-6 text-slate-800">Générer une invitation</h2>
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Type de compte</label>
              <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:ring-1 focus:ring-primary outline-none">
                <option value="parent">Parent</option>
                <option value="student">Élève autonome</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prénom</label>
              <input type="text" required value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:ring-1 focus:ring-primary outline-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:ring-1 focus:ring-primary outline-none" placeholder="Optionnel si téléphone renseigné" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
              <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl focus:ring-1 focus:ring-primary outline-none" placeholder="Optionnel si email renseigné" />
            </div>

            <button type="submit" disabled={loading || (!formData.email && !formData.phone)} className="w-full py-3 bg-slate-900 text-white rounded-xl font-semibold hover:bg-slate-800 transition disabled:opacity-50 mt-4 shadow-md">
              {loading ? 'Génération...' : 'Créer l\'invitation'}
            </button>
          </form>
        </div>

        <div>
          {invitationLink && (
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-green-800 font-bold mb-2 flex items-center gap-2">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Lien généré avec succès !
              </h3>
              <p className="text-green-700 text-sm mb-4">Envoyez ce lien à l'utilisateur pour qu'il finalise la création de son compte :</p>
              
              <div className="flex gap-2">
                <input type="text" readOnly value={invitationLink} className="flex-1 p-3 bg-white border border-green-300 rounded-xl outline-none text-slate-600 text-sm font-mono" />
                <button onClick={() => navigator.clipboard.writeText(invitationLink)} className="px-4 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition shadow-sm font-semibold text-sm">
                  Copier
                </button>
              </div>
            </div>
          )}

          {!invitationLink && (
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-8 text-center text-slate-500 h-full flex flex-col items-center justify-center">
              <svg className="w-12 h-12 mb-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Remplissez le formulaire à gauche pour générer un lien d'invitation sécurisé.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
