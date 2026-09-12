"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { invitationApi, invitationTemplateApi, InvitationLog, InvitationTemplate } from '@/lib/services';

export default function AdminInvitationsPage() {
  const [activeView, setActiveView] = useState<'create' | 'templates' | 'history'>('create');
  
  // --- Create Invitation State ---
  const [loading, setLoading] = useState(false);
  const [invitationLink, setInvitationLink] = useState('');
  const [formData, setFormData] = useState({
    role: 'parent',
    first_name: '',
    email: '',
    phone: '',
    delivery_channel: 'email',
    use_template: true,
    template_id: '',
    custom_subject: '',
    custom_body: ''
  });

  // --- Templates State ---
  const [templates, setTemplates] = useState<InvitationTemplate[]>([]);
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<Partial<InvitationTemplate> | null>(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [history, setHistory] = useState<InvitationLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  
const loadTemplates = useCallback(async () => {
    try {
      setLoadingTemplates(true);
      const res = await invitationTemplateApi.list();
      setTemplates(res.data);
      if (res.data.length > 0 && !formData.template_id) {
        setFormData(prev => ({ ...prev, template_id: String(res.data[0].id) }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTemplates(false);
    }
  }, [formData.template_id]);
  
  const loadHistory = useCallback(async () => {
    try {
      setLoadingHistory(true);
      const res = await invitationApi.list();
      setHistory(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingHistory(false);
    }
  }, []);
  
  useEffect(() => {
    (async () => {
      await loadTemplates();
    })();
  }, [loadTemplates]);
  
  useEffect(() => {
    if (activeView === 'history') {
      (async () => {
        await loadHistory();
      })();
    }
  }, [activeView, loadHistory]);
  
  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setInvitationLink('');
      
      const payload: Parameters<typeof invitationApi.create>[0] = {
        role: formData.role,
        first_name: formData.first_name,
        email: formData.email || undefined,
        phone: formData.phone || undefined,
        delivery_channel: formData.delivery_channel,
      };

      if (formData.use_template && formData.template_id) {
        payload.template_id = parseInt(formData.template_id);
      } else {
        payload.custom_subject = formData.custom_subject;
        payload.custom_body = formData.custom_body;
      }

      const response = await invitationApi.create(payload);
      setInvitationLink(response.link);
      alert('Invitation cr&eacute;&eacute;e et envoy&eacute;e !');
      
      setFormData({ ...formData, first_name: '', email: '', phone: '' });
    } catch (error: unknown) {
      console.error(error);
      alert(error instanceof Error ? error.message : 'Erreur lors de la cr&eacute;ation.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;
    try {
      if (editingTemplate.id) {
        await invitationTemplateApi.update(editingTemplate.id, editingTemplate);
      } else {
        await invitationTemplateApi.create(editingTemplate);
      }
      setIsTemplateModalOpen(false);
      setEditingTemplate(null);
      loadTemplates();
    } catch (error: unknown) {
      alert(error instanceof Error ? error.message : 'Erreur');
    }
  };

  const handleDeleteTemplate = async (id: number) => {
    if (await confirm('Voulez-vous supprimer ce modèle ?')) {
      try {
        await invitationTemplateApi.destroy(id);
        loadTemplates();
      } catch (e) {
        console.error(e);
      }
    }
  };

  return (
    <div className="admin-page-container">
      {/* Navigation implicite par boutons */}
      <div className="flex justify-end gap-3 mb-6">
        {activeView !== 'create' && (
          <button 
            onClick={() => setActiveView('create')} 
            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition"
          >
            &larr; Retour &agrave; l&apos;envoi
          </button>
        )}
        {activeView === 'create' && (
          <>
            <button 
              onClick={() => setActiveView('templates')} 
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition shadow-sm"
            >
              Gérer les modèles
            </button>
            <button 
              onClick={() => setActiveView('history')} 
              className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-medium hover:bg-slate-50 transition shadow-sm"
            >
              Historique des envois
            </button>
          </>
        )}
      </div>

      <div>
        {activeView === 'create' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-8 text-slate-800">Envoyer une invitation</h2>
            
            {invitationLink && (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-6 shadow-sm mb-8">
                <h3 className="text-green-800 font-bold mb-2">Invitation envoyée !</h3>
                <p className="text-green-700 text-sm mb-4">Le lien a été envoyé. Vous pouvez aussi le copier :</p>
                <div className="flex gap-2">
                  <input type="text" readOnly value={invitationLink} className="flex-1 p-3 bg-white border border-green-300 rounded-xl outline-none text-sm font-mono" />
                  <button onClick={() => navigator.clipboard.writeText(invitationLink)} className="px-4 py-3 bg-green-600 text-white rounded-xl font-semibold text-sm hover:bg-green-700 transition">Copier</button>
                </div>
              </div>
            )}

            <form onSubmit={handleInvite} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Type de compte</label>
                  <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition">
                    <option value="parent">Parent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Prénom</label>
                  <input type="text" required value={formData.first_name} onChange={e => setFormData({...formData, first_name: e.target.value})} className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition" placeholder="Prénom du destinataire" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
                  <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition" placeholder="exemple@email.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Téléphone</label>
                  <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition" placeholder="+33 6 00 00 00 00" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">Canal d&apos;envoi</label>
                <div className="flex gap-6">
                  {['email', 'whatsapp', 'sms'].map(channel => (
                    <label key={channel} className={`flex items-center gap-3 p-4 border rounded-xl transition flex-1 ${channel === 'email' ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'} ${formData.delivery_channel === channel ? 'border-primary bg-primary/5 ring-1 ring-primary/20' : 'border-slate-200'}`}>
                      <input type="radio" name="channel" value={channel} checked={formData.delivery_channel === channel} onChange={e => setFormData({...formData, delivery_channel: e.target.value})} disabled={channel !== 'email'} className="w-4 h-4 text-primary focus:ring-primary border-gray-300" />
                      <span className="capitalize font-medium text-slate-700">{channel}{channel !== 'email' ? ' (bientôt)' : ''}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <div className="flex gap-6 mb-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={formData.use_template} onChange={() => setFormData({...formData, use_template: true})} className="w-4 h-4 text-primary" />
                    <span className="font-medium text-slate-700">Utiliser un modèle</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={!formData.use_template} onChange={() => setFormData({...formData, use_template: false})} className="w-4 h-4 text-primary" />
                    <span className="font-medium text-slate-700">Message personnalisé</span>
                  </label>
                </div>

                {formData.use_template ? (
                  <div>
                    <select value={formData.template_id} onChange={e => setFormData({...formData, template_id: e.target.value})} className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition">
                      {templates.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                    {templates.length === 0 && (
                      <p className="text-sm text-amber-600 mt-2">Aucun modèle disponible. Veuillez en créer un ou utiliser un message personnalisé.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Objet (Email)</label>
                      <input type="text" placeholder="Bienvenue sur FrancoScience" value={formData.custom_subject} onChange={e => setFormData({...formData, custom_subject: e.target.value})} className="w-full p-3.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Contenu</label>
                      <textarea rows={5} placeholder="Bonjour {prenom},&#10;&#10;Voici votre lien : {lien}" value={formData.custom_body} onChange={e => setFormData({...formData, custom_body: e.target.value})} className="w-full p-3.5 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition" />
                      <p className="text-xs text-slate-500 mt-2">Variables disponibles : {"{prenom}"}, {"{lien}"}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-4">
                <button type="submit" disabled={loading || (!formData.email && !formData.phone)} className="w-full py-4 bg-primary text-white rounded-xl font-bold text-lg hover:bg-primary-hover transition disabled:opacity-50 shadow-sm hover:shadow">
                  {loading ? 'Envoi en cours...' : 'Envoyer l\'invitation'}
                </button>
              </div>
            </form>
          </div>
        )}

        {activeView === 'templates' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-bold text-slate-800">Modèles d&apos;invitation</h2>
              <button onClick={() => { setEditingTemplate({ name: '', subject: '', body: '' }); setIsTemplateModalOpen(true); }} className="px-5 py-2.5 bg-primary text-white rounded-xl font-semibold hover:bg-primary-hover transition shadow-sm">
                + Nouveau Modèle
              </button>
            </div>
            {loadingTemplates ? <p className="text-slate-500">Chargement des modèles...</p> : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map(t => (
                  <div key={t.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:shadow-md transition">
                    <h3 className="font-bold text-lg mb-2 text-slate-800">{t.name}</h3>
                    <p className="text-sm font-medium text-slate-600 mb-1 truncate">Objet: {t.subject}</p>
                    <p className="text-sm text-slate-500 mb-6 line-clamp-3">{t.body}</p>
                    <div className="flex gap-4 pt-4 border-t border-slate-200">
                      <button onClick={() => { setEditingTemplate(t); setIsTemplateModalOpen(true); }} className="text-sm text-primary font-semibold hover:text-primary-hover">Modifier</button>
                      <button onClick={() => handleDeleteTemplate(t.id)} className="text-sm text-red-600 font-semibold hover:text-red-700">Supprimer</button>
                    </div>
                  </div>
                ))}
                {templates.length === 0 && (
                  <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 rounded-2xl">
                    <p className="text-slate-500">Aucun mod&egrave;le n&apos;a &eacute;t&eacute; cr&eacute;&eacute;.</p>
                  </div>
                )}
              </div>
            )}

            {isTemplateModalOpen && editingTemplate && (
              <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-xl">
                  <h2 className="text-2xl font-bold mb-6 text-slate-800">{editingTemplate.id ? 'Modifier le modèle' : 'Créer un modèle'}</h2>
                  <form onSubmit={handleSaveTemplate} className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-slate-700">Nom du modèle</label>
                      <input type="text" required value={editingTemplate.name || ''} onChange={e => setEditingTemplate({...editingTemplate, name: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition bg-slate-50" placeholder="Ex: Invitation inscription" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5 text-slate-700">Objet (pour les envois Email)</label>
                      <input type="text" required value={editingTemplate.subject || ''} onChange={e => setEditingTemplate({...editingTemplate, subject: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition bg-slate-50" placeholder="Sujet de l&apos;email" />
                    </div>
                    <div>
                      <div className="flex justify-between mb-1.5">
                        <label className="block text-sm font-medium text-slate-700">Contenu du message</label>
                        <span className="text-xs text-slate-400">Variables: {"{prenom}"}, {"{lien}"}</span>
                      </div>
                      <textarea required rows={6} value={editingTemplate.body || ''} onChange={e => setEditingTemplate({...editingTemplate, body: e.target.value})} className="w-full p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition bg-slate-50" placeholder="Rédigez votre message ici..." />
                    </div>
                    <div className="flex justify-end gap-3 pt-6 mt-2 border-t border-slate-100">
                      <button type="button" onClick={() => setIsTemplateModalOpen(false)} className="px-5 py-2.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition font-medium">Annuler</button>
                      <button type="submit" className="px-5 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-hover transition font-medium shadow-sm">Enregistrer</button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {activeView === 'history' && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
            <h2 className="text-2xl font-bold mb-6 text-slate-800">Historique des envois</h2>
            <div className="table-container rounded-xl overflow-hidden border border-slate-200">
              <table className="prospects-table w-full text-left">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="p-4 font-semibold text-slate-700">Destinataire</th>
                    <th className="p-4 font-semibold text-slate-700">Canal</th>
                    <th className="p-4 font-semibold text-slate-700">Statut</th>
                    <th className="p-4 font-semibold text-slate-700">Date d&apos;envoi</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingHistory ? (
                    <tr><td colSpan={4} className="text-center p-8 text-slate-500">Chargement de l&apos;historique...</td></tr>
                  ) : history.length === 0 ? (
                    <tr><td colSpan={4} className="text-center p-8 text-slate-500">Aucune invitation n&apos;a &eacute;t&eacute; envoy&eacute;e.</td></tr>
                  ) : (
                    history.map(item => (
                      <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition">
                        <td className="p-4">
                          <div className="font-bold text-slate-800">{item.user?.first_name} {item.user?.last_name}</div>
                          <div className="text-sm text-slate-500 mt-1">{item.destination}</div>
                        </td>
                        <td className="p-4">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-800 capitalize">
                            {item.delivery_channel}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`status-badge ${item.status}`}>
                            {item.status}
                          </span>
                        </td>
                        <td className="p-4 text-sm text-slate-600">
                          {item.sent_at ? new Date(item.sent_at).toLocaleString('fr-FR', {
                            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                          }) : '---'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
