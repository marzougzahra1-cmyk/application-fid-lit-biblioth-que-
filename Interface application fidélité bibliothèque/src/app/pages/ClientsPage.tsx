import React, { useState, useEffect } from 'react';
import { Plus, Eye, Edit, Trash2, Filter } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { SearchBar } from '../components/SearchBar';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/Table';
import { Badge } from '../components/Badge';
import { Modal, ModalFooter } from '../components/Modal';
import { Input, Select } from '../components/Input';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

export function ClientsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [clients, setClients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('Tous');
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ prenom: '', nom: '', email: '', telephone: '' });
  const [submitting, setSubmitting] = useState(false);

  // Edit state
  const [editingClientId, setEditingClientId] = useState<number | string | null>(null);

  // Confirm dialog states
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | number | null>(null);
  const [confirmEditOpen, setConfirmEditOpen] = useState(false);

  const loadClients = () => {
    api.getClients().then(setClients).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { loadClients(); }, []);

  const filteredClients = clients.filter(client => {
    const matchesSearch = 
      (client.nom || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client.prenom || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (client.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'Tous' || client.statut === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const openAddModal = () => {
    setEditingClientId(null);
    setFormData({ prenom: '', nom: '', email: '', telephone: '' });
    setShowModal(true);
  };

  const openEditModal = (client: any) => {
    setEditingClientId(client.id);
    setFormData({
      prenom: client.prenom || '',
      nom: client.nom || '',
      email: client.email || '',
      telephone: client.telephone || ''
    });
    setShowModal(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingClientId) {
      // Show confirmation before editing
      setConfirmEditOpen(true);
    } else {
      // Create directly (no confirmation needed for new clients)
      doSaveClient();
    }
  };

  const doSaveClient = async () => {
    setSubmitting(true);
    try {
      if (editingClientId) {
        await api.updateClient(editingClientId, formData);
        showToast('Client modifié avec succès !', 'success');
      } else {
        await api.createClient(formData);
        showToast('Client ajouté avec succès !', 'success');
      }
      setShowModal(false);
      setEditingClientId(null);
      setFormData({ prenom: '', nom: '', email: '', telephone: '' });
      loadClients();
    } catch (err: any) {
      showToast(err?.error || (editingClientId ? 'Erreur lors de la modification' : 'Erreur lors de la création'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditConfirm = () => {
    setConfirmEditOpen(false);
    doSaveClient();
  };

  const handleDeleteClick = (id: string | number) => {
    setDeleteTargetId(id);
    setConfirmDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deleteTargetId === null) return;
    setConfirmDeleteOpen(false);
    try {
      await api.deleteClient(deleteTargetId);
      loadClients();
      showToast('Client supprimé avec succès', 'success');
    } catch (err: any) {
      showToast(err?.error || 'Erreur lors de la suppression', 'error');
    }
    setDeleteTargetId(null);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-[#6B7280]">Chargement...</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1F2937] mb-2">Gestion des Clients</h1>
          <p className="text-[#6B7280]">Gérez vos clients et leurs informations</p>
        </div>
        <Button onClick={openAddModal}><Plus className="w-5 h-5" />Ajouter un client</Button>
      </div>

      <Card>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Rechercher par nom, email..." />
            </div>
            <div className="flex gap-2">
              <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
                options={[{ value: 'Tous', label: 'Tous les statuts' }, { value: 'Actif', label: 'Actif' }, { value: 'Inactif', label: 'Inactif' }]}
                className="w-48" />
              <Button variant="outline"><Filter className="w-4 h-4" /></Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent padding={false}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nom complet</TableHead>
                <TableHead>Téléphone</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Carte fidélité</TableHead>
                <TableHead>Points</TableHead>
                <TableHead>Niveau</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.id}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{client.prenom} {client.nom}</div>
                      <div className="text-xs text-[#9CA3AF]">Inscrit le {new Date(client.dateInscription).toLocaleDateString('fr-FR')}</div>
                    </div>
                  </TableCell>
                  <TableCell>{client.telephone}</TableCell>
                  <TableCell>{client.email}</TableCell>
                  <TableCell className="font-mono text-xs">{client.carteId || '—'}</TableCell>
                  <TableCell><span className="font-semibold text-[#3B82F6]">{client.points}</span></TableCell>
                  <TableCell>
                    <Badge variant={client.niveau === 'Platine' ? 'info' : client.niveau === 'Or' ? 'warning' : 'default'}>{client.niveau}</Badge>
                  </TableCell>
                  <TableCell><Badge variant={client.statut === 'Actif' ? 'success' : 'danger'}>{client.statut}</Badge></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <button onClick={() => navigate(`/clients/${client.id}`)} className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors cursor-pointer" title="Voir"><Eye className="w-4 h-4 text-[#3B82F6]" /></button>
                      <button onClick={() => openEditModal(client)} className="p-2 hover:bg-[#F3F4F6] rounded-lg transition-colors cursor-pointer" title="Modifier"><Edit className="w-4 h-4 text-[#6B7280]" /></button>
                      <button onClick={() => handleDeleteClick(client.id)} className="p-2 hover:bg-[#FEE2E2] rounded-lg transition-colors cursor-pointer" title="Supprimer"><Trash2 className="w-4 h-4 text-[#EF4444]" /></button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add / Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingClientId(null); }}
        title={editingClientId ? "Modifier le client" : "Ajouter un nouveau client"}
        size="lg"
      >
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Prénom" placeholder="Jean" required value={formData.prenom} onChange={(e) => setFormData({...formData, prenom: e.target.value})} />
            <Input label="Nom" placeholder="Dupont" required value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} />
          </div>
          <Input label="Email" type="email" placeholder="jean.dupont@email.com" required value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
          <Input label="Téléphone" type="tel" placeholder="06 12 34 56 78" value={formData.telephone} onChange={(e) => setFormData({...formData, telephone: e.target.value})} />
          <ModalFooter>
            <Button variant="outline" type="button" onClick={() => { setShowModal(false); setEditingClientId(null); }}>Annuler</Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting
                ? (editingClientId ? 'Modification...' : 'Ajout...')
                : (editingClientId ? 'Enregistrer les modifications' : 'Ajouter le client')
              }
            </Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* Confirm Edit Dialog */}
      <ConfirmDialog
        isOpen={confirmEditOpen}
        onConfirm={handleEditConfirm}
        onCancel={() => setConfirmEditOpen(false)}
        title="Confirmer la modification ?"
        message={`Vous êtes sur le point de modifier les informations de ${formData.prenom} ${formData.nom}. Voulez-vous continuer ?`}
        confirmText="Modifier"
        cancelText="Annuler"
        variant="warning"
      />

      {/* Confirm Delete Dialog */}
      <ConfirmDialog
        isOpen={confirmDeleteOpen}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmDeleteOpen(false); setDeleteTargetId(null); }}
        title="Supprimer ce client ?"
        message="Cette action est irréversible. Toutes les données associées à ce client (carte de fidélité, transactions, points) seront supprimées définitivement."
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  );
}
