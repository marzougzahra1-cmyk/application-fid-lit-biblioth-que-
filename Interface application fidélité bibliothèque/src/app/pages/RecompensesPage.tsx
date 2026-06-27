import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Package } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { SearchBar } from '../components/SearchBar';
import { Badge } from '../components/Badge';
import { Modal, ModalFooter } from '../components/Modal';
import { Input, TextArea } from '../components/Input';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

export function RecompensesPage() {
  const { showToast } = useToast();
  const [rewards, setRewards] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ nom: '', description: '', pointsRequis: '', stock: '', image: '' });

  // Confirm dialog state
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);

  const load = () => { api.getRewards().then(setRewards).catch(console.error).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, []);

  const filteredRecompenses = rewards.filter(r =>
    (r.nom || '').toLowerCase().includes(searchQuery.toLowerCase()) || (r.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleEditClick = (r: any) => {
    setFormData({ nom: r.nom, description: r.description, pointsRequis: String(r.pointsRequis), stock: String(r.stock), image: r.image });
    setEditingId(r.id);
    setShowAddModal(true);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = { nom: formData.nom, pointsRequis: parseInt(formData.pointsRequis), description: formData.description, image: formData.image, stock: parseInt(formData.stock) || -1 };
      if (editingId) {
        await api.updateReward(editingId, payload);
        showToast('Récompense modifiée avec succès !', 'success');
      } else {
        await api.createReward(payload);
        showToast('Récompense ajoutée avec succès !', 'success');
      }
      setShowAddModal(false); setEditingId(null); setFormData({ nom: '', description: '', pointsRequis: '', stock: '', image: '' }); load();
    } catch (err: any) { showToast(err?.error || 'Erreur', 'error'); }
  };

  const handleDeleteClick = (id: number) => {
    setDeleteTargetId(id);
    setConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deleteTargetId === null) return;
    setConfirmOpen(false);
    try {
      await api.deleteReward(deleteTargetId);
      load();
      showToast('Récompense supprimée avec succès', 'success');
    } catch (err: any) {
      showToast(err?.error || 'Erreur', 'error');
    }
    setDeleteTargetId(null);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-[#6B7280]">Chargement...</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-[#1F2937] mb-2">Gestion des Récompenses</h1><p className="text-[#6B7280]">Gérez le catalogue de récompenses</p></div>
        <Button onClick={() => { setEditingId(null); setFormData({ nom: '', description: '', pointsRequis: '', stock: '', image: '' }); setShowAddModal(true); }}><Plus className="w-5 h-5" />Ajouter une récompense</Button>
      </div>

      <Card><CardContent><SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Rechercher une récompense..." /></CardContent></Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecompenses.map((r) => (
          <Card key={r.id} className="overflow-hidden hover:shadow-lg transition-shadow">
            <div className="h-48 overflow-hidden bg-[#F3F4F6]">
              <img src={r.image || 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400'} alt={r.nom} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
            </div>
            <CardContent>
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-lg text-[#1F2937]">{r.nom}</h3>
                <Badge variant={r.disponible ? 'success' : 'danger'}>{r.disponible ? 'Disponible' : 'Indisponible'}</Badge>
              </div>
              <p className="text-sm text-[#6B7280] mb-4 line-clamp-2">{r.description}</p>
              <div className="flex items-center justify-between mb-4">
                <div><p className="text-xs text-[#9CA3AF]">Points requis</p><p className="text-2xl font-bold text-[#3B82F6]">{r.pointsRequis}</p></div>
                <div className="text-right"><p className="text-xs text-[#9CA3AF]">Stock</p><div className="flex items-center gap-1"><Package className="w-4 h-4 text-[#6B7280]" /><p className="text-lg font-semibold text-[#1F2937]">{r.stock === -1 ? '∞' : r.stock}</p></div></div>
              </div>
              <div className="flex gap-2 pt-4 border-t border-[#E5E7EB]">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEditClick(r)}><Edit className="w-4 h-4" />Modifier</Button>
                <Button variant="danger" size="sm" onClick={() => handleDeleteClick(r.id)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title={editingId ? "Modifier la récompense" : "Ajouter une nouvelle récompense"} size="lg">
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Nom de la récompense" placeholder="Ex: Réduction 10€" required value={formData.nom} onChange={(e) => setFormData({...formData, nom: e.target.value})} />
          <TextArea label="Description" placeholder="Décrivez la récompense..." rows={3} required value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Points requis" type="number" placeholder="100" min="1" required value={formData.pointsRequis} onChange={(e) => setFormData({...formData, pointsRequis: e.target.value})} />
            <Input label="Stock disponible" type="number" placeholder="50" min="0" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} />
          </div>
          <Input label="URL de l'image" type="url" placeholder="https://example.com/image.jpg" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} />
          <ModalFooter>
            <Button variant="outline" onClick={() => setShowAddModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary">{editingId ? "Enregistrer les modifications" : "Ajouter la récompense"}</Button>
          </ModalFooter>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onConfirm={handleDeleteConfirm}
        onCancel={() => { setConfirmOpen(false); setDeleteTargetId(null); }}
        title="Supprimer cette récompense ?"
        message="Cette action est irréversible. La récompense sera retirée du catalogue définitivement."
        confirmText="Supprimer"
        cancelText="Annuler"
        variant="danger"
      />
    </div>
  );
}
