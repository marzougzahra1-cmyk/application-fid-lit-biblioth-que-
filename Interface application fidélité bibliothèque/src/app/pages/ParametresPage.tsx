import React, { useState } from 'react';
import { Save, Building2, Settings, Shield, Users as UsersIcon, Plus, Edit, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { Input, TextArea, Select } from '../components/Input';
import { Badge } from '../components/Badge';
import { Modal, ModalFooter } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

export function ParametresPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'general' | 'program' | 'users' | 'security'>('general');

  const [generalSettings, setGeneralSettings] = useState({
    company_name: '',
    company_desc: '',
    company_email: '',
    company_phone: '',
    company_address: '',
    company_website: ''
  });

  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    api.getSettings().then(data => {
      setGeneralSettings({
        company_name: data.company_name || 'Bibliothèque Municipale',
        company_desc: data.company_desc || 'Bibliothèque et centre culturel au service de la communauté',
        company_email: data.company_email || 'contact@bibliotheque.fr',
        company_phone: data.company_phone || '01 23 45 67 89',
        company_address: data.company_address || '12 Rue de la Culture, 75000 Paris',
        company_website: data.company_website || 'https://www.bibliotheque.fr'
      });
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, []);

  const [programSettings, setProgramSettings] = useState(() => {
    const saved = localStorage.getItem('biblio_program_settings');
    return saved ? JSON.parse(saved) : {
      pointsEuro: '10',
      duree: '365',
      autoLevel: true,
      emailNotif: true
    };
  });

  const [securitySettings, setSecuritySettings] = useState(() => {
    const saved = localStorage.getItem('biblio_security_settings');
    return saved ? JSON.parse(saved) : {
      twoFactor: true,
      sessionExp: '30',
      logHistory: true
    };
  });

  const [levelsSettings, setLevelsSettings] = useState(() => {
    const saved = localStorage.getItem('biblio_levels_settings');
    return saved ? JSON.parse(saved) : [
      { niveau: 'Bronze', min: 0, max: 500, color: 'orange' },
      { niveau: 'Argent', min: 501, max: 1000, color: 'gray' },
      { niveau: 'Or', min: 1001, max: 2000, color: 'yellow' },
      { niveau: 'Platine', min: 2001, max: 999999, color: 'purple' }
    ];
  });

  const [adminSettings, setAdminSettings] = useState(() => {
    const saved = localStorage.getItem('biblio_admin_settings');
    return saved ? JSON.parse(saved) : [
      { id: 1, nom: 'Amina Bennis', email: 'amina.bennis@bibliotheque.fr', role: 'Super Admin', actif: true },
      { id: 2, nom: 'Yassine Tazi', email: 'yassine.tazi@bibliotheque.fr', role: 'Admin', actif: true },
      { id: 3, nom: 'Salma Chraibi', email: 'salma.chraibi@bibliotheque.fr', role: 'Gestionnaire', actif: true }
    ];
  });
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState<number | null>(null);
  const [adminFormData, setAdminFormData] = useState({ nom: '', email: '', role: 'Admin', actif: true });

  // Confirm dialog state for admin deletion
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteAdminId, setDeleteAdminId] = useState<number | null>(null);

  const handleSaveAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    let newAdmins = [...adminSettings];
    if (editingAdminId) {
      newAdmins = newAdmins.map(a => a.id === editingAdminId ? { ...adminFormData, id: editingAdminId } : a);
    } else {
      newAdmins.push({ ...adminFormData, id: Date.now() });
    }
    setAdminSettings(newAdmins);
    localStorage.setItem('biblio_admin_settings', JSON.stringify(newAdmins));
    setShowAdminModal(false);
    showToast(editingAdminId ? 'Administrateur modifié avec succès !' : 'Administrateur ajouté avec succès !', 'success');
  };

  const handleDeleteAdminClick = (id: number) => {
    setDeleteAdminId(id);
    setConfirmOpen(true);
  };

  const handleDeleteAdminConfirm = () => {
    if (deleteAdminId === null) return;
    const newAdmins = adminSettings.filter((a: any) => a.id !== deleteAdminId);
    setAdminSettings(newAdmins);
    localStorage.setItem('biblio_admin_settings', JSON.stringify(newAdmins));
    setConfirmOpen(false);
    setDeleteAdminId(null);
    showToast('Administrateur supprimé avec succès', 'success');
  };

  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' });

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.new !== passwordForm.confirm) {
      showToast("Le nouveau mot de passe et la confirmation ne correspondent pas.", 'error');
      return;
    }
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr) {
        showToast("Utilisateur non connecté.", 'error');
        return;
      }
      const user = JSON.parse(userStr);
      await api.changePassword({ 
        username: user.username, 
        currentPassword: passwordForm.current, 
        newPassword: passwordForm.new 
      });
      showToast('Mot de passe mis à jour avec succès !', 'success');
      setPasswordForm({ current: '', new: '', confirm: '' });
    } catch (err: any) {
      showToast(err?.error || "Erreur lors de la mise à jour du mot de passe.", 'error');
    }
  };

  const tabs = [
    { id: 'general', label: 'Informations générales', icon: Building2 },
    { id: 'program', label: 'Programme de fidélité', icon: Settings },
    { id: 'users', label: 'Administrateurs', icon: UsersIcon },
    { id: 'security', label: 'Sécurité', icon: Shield }
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-[#1F2937] mb-2">Paramètres</h1>
        <p className="text-[#6B7280]">Configurez votre système de fidélité</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><p className="text-[#6B7280]">Chargement des paramètres...</p></div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Navigation des onglets */}
        <Card className="lg:col-span-1 h-fit">
          <CardContent>
            <nav className="space-y-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                      activeTab === tab.id
                        ? 'bg-[#3B82F6] text-white'
                        : 'text-[#6B7280] hover:bg-[#F3F4F6]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium text-sm">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </CardContent>
        </Card>

        {/* Contenu */}
        <div className="lg:col-span-3 space-y-6">
          {/* Informations générales */}
          {activeTab === 'general' && (
            <Card>
              <CardHeader>
                <CardTitle>Informations de la bibliothèque</CardTitle>
              </CardHeader>
              <CardContent>
                <form className="space-y-4" onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await api.updateSettings(generalSettings);
                    showToast('Paramètres enregistrés avec succès !', 'success');
                  } catch (err: any) {
                    showToast(err?.error || 'Erreur lors de la sauvegarde', 'error');
                  }
                }}>
                  <Input
                    label="Nom de la bibliothèque"
                    value={generalSettings.company_name}
                    onChange={(e) => setGeneralSettings({...generalSettings, company_name: e.target.value})}
                    required
                  />
                  <TextArea
                    label="Description"
                    value={generalSettings.company_desc}
                    onChange={(e) => setGeneralSettings({...generalSettings, company_desc: e.target.value})}
                    rows={3}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Email"
                      type="email"
                      value={generalSettings.company_email}
                      onChange={(e) => setGeneralSettings({...generalSettings, company_email: e.target.value})}
                      required
                    />
                    <Input
                      label="Téléphone"
                      type="tel"
                      value={generalSettings.company_phone}
                      onChange={(e) => setGeneralSettings({...generalSettings, company_phone: e.target.value})}
                      required
                    />
                  </div>
                  <Input
                    label="Adresse"
                    value={generalSettings.company_address}
                    onChange={(e) => setGeneralSettings({...generalSettings, company_address: e.target.value})}
                  />
                  <Input
                    label="Site web"
                    type="url"
                    value={generalSettings.company_website}
                    onChange={(e) => setGeneralSettings({...generalSettings, company_website: e.target.value})}
                  />
                  <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E7EB]">
                    <Button variant="outline" type="button" onClick={() => {
                      api.getSettings().then(data => setGeneralSettings(data));
                    }}>Annuler</Button>
                    <Button type="submit" variant="primary">
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Programme de fidélité */}
          {activeTab === 'program' && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Configuration du programme</CardTitle>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4" onSubmit={(e) => {
                    e.preventDefault();
                    localStorage.setItem('biblio_program_settings', JSON.stringify(programSettings));
                    showToast('Paramètres du programme enregistrés avec succès !', 'success');
                  }}>
                    <Input
                      label="Points par euro dépensé"
                      type="number"
                      value={programSettings.pointsEuro}
                      onChange={(e) => setProgramSettings({...programSettings, pointsEuro: e.target.value})}
                      min="1"
                      required
                    />
                    <Input
                      label="Durée de validité des points (jours)"
                      type="number"
                      value={programSettings.duree}
                      onChange={(e) => setProgramSettings({...programSettings, duree: e.target.value})}
                      min="1"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="autoLevel"
                        className="rounded border-[#E5E7EB] text-[#3B82F6] focus:ring-[#3B82F6]"
                        checked={programSettings.autoLevel}
                        onChange={(e) => setProgramSettings({...programSettings, autoLevel: e.target.checked})}
                      />
                      <label htmlFor="autoLevel" className="text-sm text-[#374151]">
                        Mise à jour automatique du niveau de fidélité
                      </label>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="emailNotif"
                        className="rounded border-[#E5E7EB] text-[#3B82F6] focus:ring-[#3B82F6]"
                        checked={programSettings.emailNotif}
                        onChange={(e) => setProgramSettings({...programSettings, emailNotif: e.target.checked})}
                      />
                      <label htmlFor="emailNotif" className="text-sm text-[#374151]">
                        Envoyer des notifications par email
                      </label>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-[#E5E7EB]">
                      <Button variant="outline" type="button" onClick={() => {
                        const saved = localStorage.getItem('biblio_program_settings');
                        if (saved) setProgramSettings(JSON.parse(saved));
                      }}>Annuler</Button>
                      <Button type="submit" variant="primary">
                        <Save className="w-4 h-4" />
                        Enregistrer
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Niveaux de fidélité</CardTitle>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4" onSubmit={(e) => {
                    e.preventDefault();
                    localStorage.setItem('biblio_levels_settings', JSON.stringify(levelsSettings));
                    showToast('Niveaux de fidélité enregistrés avec succès !', 'success');
                  }}>
                    {levelsSettings.map((item: any, index: number) => (
                      <div key={item.niveau} className="grid grid-cols-3 gap-4 items-center p-4 bg-[#F9FAFB] rounded-xl">
                        <div>
                          <Badge variant="default">{item.niveau}</Badge>
                        </div>
                        <Input
                          label="Points minimum"
                          type="number"
                          value={item.min}
                          onChange={(e) => {
                            const newLevels = [...levelsSettings];
                            newLevels[index].min = parseInt(e.target.value) || 0;
                            setLevelsSettings(newLevels);
                          }}
                          size="sm"
                        />
                        <Input
                          label="Points maximum"
                          type="number"
                          value={item.max}
                          onChange={(e) => {
                            const newLevels = [...levelsSettings];
                            newLevels[index].max = parseInt(e.target.value) || 0;
                            setLevelsSettings(newLevels);
                          }}
                          size="sm"
                        />
                      </div>
                    ))}
                    <div className="flex justify-end pt-4 border-t border-[#E5E7EB]">
                      <Button type="submit" variant="primary">
                        <Save className="w-4 h-4 mr-2" />
                        Enregistrer
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </>
          )}

          {/* Administrateurs */}
          {activeTab === 'users' && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Gestion des administrateurs</CardTitle>
                  <Button variant="primary" size="sm" onClick={() => {
                    setEditingAdminId(null);
                    setAdminFormData({ nom: '', email: '', role: 'Admin', actif: true });
                    setShowAdminModal(true);
                  }}>
                    <Plus className="w-4 h-4 mr-2 inline" />
                    Ajouter un admin
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {adminSettings.map((admin: any) => (
                    <div key={admin.id} className="flex items-center justify-between p-4 bg-[#F9FAFB] rounded-xl hover:bg-[#F3F4F6] transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#1E3A8A] flex items-center justify-center text-white font-bold">
                          {admin.nom.split(' ').map((n: string) => n[0]).join('')}
                        </div>
                        <div>
                          <p className="font-semibold text-[#1F2937]">{admin.nom}</p>
                          <p className="text-sm text-[#6B7280]">{admin.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge variant="info">{admin.role}</Badge>
                        <Badge variant={admin.actif ? 'success' : 'danger'}>
                          {admin.actif ? 'Actif' : 'Inactif'}
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => {
                          setEditingAdminId(admin.id);
                          setAdminFormData({ nom: admin.nom, email: admin.email, role: admin.role, actif: admin.actif });
                          setShowAdminModal(true);
                        }}>
                          <Edit className="w-4 h-4 mr-1 inline" /> Modifier
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => handleDeleteAdminClick(admin.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Sécurité */}
          {activeTab === 'security' && (
            <>

              <Card>
                <CardHeader>
                  <CardTitle>Changer le mot de passe</CardTitle>
                </CardHeader>
                <CardContent>
                  <form className="space-y-4" onSubmit={handleChangePassword}>
                    <Input
                      label="Mot de passe actuel"
                      type="password"
                      value={passwordForm.current}
                      onChange={e => setPasswordForm({...passwordForm, current: e.target.value})}
                      required
                    />
                    <Input
                      label="Nouveau mot de passe"
                      type="password"
                      value={passwordForm.new}
                      onChange={e => setPasswordForm({...passwordForm, new: e.target.value})}
                      required
                    />
                    <Input
                      label="Confirmer le nouveau mot de passe"
                      type="password"
                      value={passwordForm.confirm}
                      onChange={e => setPasswordForm({...passwordForm, confirm: e.target.value})}
                      required
                    />
                    <div className="flex justify-end pt-4 border-t border-[#E5E7EB]">
                      <Button type="submit" variant="primary">
                        Mettre à jour le mot de passe
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </div>
      )}

      <Modal isOpen={showAdminModal} onClose={() => setShowAdminModal(false)} title={editingAdminId ? "Modifier l'administrateur" : "Ajouter un administrateur"}>
        <form onSubmit={handleSaveAdmin} className="space-y-4">
          <Input label="Nom complet" required value={adminFormData.nom} onChange={e => setAdminFormData({...adminFormData, nom: e.target.value})} />
          <Input label="Email" type="email" required value={adminFormData.email} onChange={e => setAdminFormData({...adminFormData, email: e.target.value})} />
          <Select label="Rôle" options={[{value: 'Super Admin', label: 'Super Admin'}, {value: 'Admin', label: 'Admin'}, {value: 'Gestionnaire', label: 'Gestionnaire'}]} value={adminFormData.role} onChange={e => setAdminFormData({...adminFormData, role: e.target.value})} />
          <div className="flex items-center gap-2">
            <input type="checkbox" id="actifToggle" checked={adminFormData.actif} onChange={e => setAdminFormData({...adminFormData, actif: e.target.checked})} className="rounded border-[#E5E7EB] text-[#3B82F6] focus:ring-[#3B82F6] w-5 h-5" />
            <label htmlFor="actifToggle" className="text-sm text-[#374151] font-medium">Compte actif</label>
          </div>
          <ModalFooter>
            <Button variant="outline" type="button" onClick={() => setShowAdminModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary">Enregistrer</Button>
          </ModalFooter>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onConfirm={handleDeleteAdminConfirm}
        onCancel={() => { setConfirmOpen(false); setDeleteAdminId(null); }}
        title="Supprimer cet administrateur ?"
        message="Cette action est irréversible. L'administrateur n'aura plus accès au système."
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  );
}
