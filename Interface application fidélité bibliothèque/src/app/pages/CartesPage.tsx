import React, { useState, useEffect } from 'react';
import { Plus, CreditCard, Check, X } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { SearchBar } from '../components/SearchBar';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/Table';
import { Badge } from '../components/Badge';
import { Modal, ModalFooter } from '../components/Modal';
import { Select } from '../components/Input';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

export function CartesPage() {
  const { showToast } = useToast();
  const [cards, setCards] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.getCards(), api.getClients()])
      .then(([c, cl]) => { setCards(c); setClients(cl); })
      .catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filteredCartes = cards.filter(carte =>
    (carte.numero || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (carte.clientNom || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId) return;
    try {
      await api.createCard(selectedClientId);
      setShowCreateModal(false);
      setSelectedClientId('');
      load();
      showToast('Carte de fidélité créée avec succès !', 'success');
    } catch (err: any) {
      showToast(err?.error || 'Erreur', 'error');
    }
  };

  const handleToggle = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'Active' ? 'inactive' : 'active';
    try {
      await api.toggleCard(id, newStatus);
      load();
      showToast(`Carte ${newStatus === 'active' ? 'réactivée' : 'désactivée'} avec succès`, 'success');
    } catch (err: any) {
      showToast(err?.error || 'Erreur', 'error');
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-[#6B7280]">Chargement...</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#1F2937] mb-2">Gestion des Cartes de Fidélité</h1>
          <p className="text-[#6B7280]">Gérez les cartes de fidélité de vos clients</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}><Plus className="w-5 h-5" />Créer une carte</Button>
      </div>

      <Card><CardContent><SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Rechercher par numéro de carte ou client..." /></CardContent></Card>

      <Card>
        <CardContent padding={false}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Numéro de carte</TableHead><TableHead>Client associé</TableHead><TableHead>Email</TableHead>
                <TableHead>Date de création</TableHead><TableHead>Points</TableHead><TableHead>Statut</TableHead><TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCartes.map((carte) => (
                <TableRow key={carte.id}>
                  <TableCell><div className="flex items-center gap-2"><CreditCard className="w-4 h-4 text-[#3B82F6]" /><span className="font-mono font-medium">{carte.numero}</span></div></TableCell>
                  <TableCell><div><div className="font-medium">{carte.clientPrenom} {carte.clientNom}</div><div className="text-xs text-[#9CA3AF]">ID: {carte.clientId}</div></div></TableCell>
                  <TableCell>{carte.clientEmail}</TableCell>
                  <TableCell>{new Date(carte.dateCreation).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell><span className="font-semibold text-[#3B82F6]">{carte.points} pts</span></TableCell>
                  <TableCell><Badge variant={carte.statut === 'Active' ? 'success' : 'danger'}>{carte.statut}</Badge></TableCell>
                  <TableCell>
                    <Button variant={carte.statut === 'Active' ? 'danger' : 'secondary'} size="sm" onClick={() => handleToggle(carte.id, carte.statut)}>
                      {carte.statut === 'Active' ? <><X className="w-4 h-4" />Désactiver</> : <><Check className="w-4 h-4" />Réactiver</>}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Créer une nouvelle carte de fidélité">
        <form onSubmit={handleCreate} className="space-y-4">
          <Select label="Sélectionner un client" value={selectedClientId} onChange={(e) => setSelectedClientId(e.target.value)} required
            options={[{ value: '', label: 'Choisir un client...' }, ...clients.map(c => ({ value: String(c.id), label: `${c.prenom} ${c.nom} - ${c.email}` }))]} />
          <div className="bg-[#F3F4F6] p-4 rounded-xl">
            <p className="text-sm text-[#6B7280] mb-2">Le numéro de carte sera généré automatiquement au format :</p>
            <p className="font-mono font-semibold text-[#1F2937]">LIB-{new Date().getFullYear()}-XXX</p>
          </div>
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowCreateModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary">Créer la carte</Button>
          </ModalFooter>
        </form>
      </Modal>
    </div>
  );
}
