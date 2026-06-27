import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { ArrowLeft, Mail, Phone, Calendar, CreditCard, TrendingUp, Gift, Award } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { Badge } from '../components/Badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/Table';
import { Modal, ModalFooter } from '../components/Modal';
import { Input, Select, TextArea } from '../components/Input';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

export function ClientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Add Points modal
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [pointsAmount, setPointsAmount] = useState('');
  const [pointsMotif, setPointsMotif] = useState('');
  const [pointsSubmitting, setPointsSubmitting] = useState(false);

  // Redeem Reward modal
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [rewards, setRewards] = useState<any[]>([]);
  const [selectedRewardId, setSelectedRewardId] = useState('');
  const [redeemSubmitting, setRedeemSubmitting] = useState(false);

  // Manage Card
  const [confirmCardOpen, setConfirmCardOpen] = useState(false);
  const [cardAction, setCardAction] = useState<'activate' | 'deactivate' | 'create'>('activate');

  const loadClient = () => {
    if (id) {
      api.getClient(id).then(setClient).catch(() => setClient(null)).finally(() => setLoading(false));
    }
  };

  useEffect(() => { loadClient(); }, [id]);

  // ── Add Points ──
  const handleAddPoints = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !pointsAmount) return;
    setPointsSubmitting(true);
    try {
      await api.createTransaction({
        client_id: parseInt(id),
        transaction_type: 'purchase',
        amount: 0,
        points: parseInt(pointsAmount),
        description: pointsMotif || 'Ajout manuel de points',
      });
      showToast(`${pointsAmount} points ajoutés avec succès !`, 'success');
      setShowPointsModal(false);
      setPointsAmount('');
      setPointsMotif('');
      loadClient();
    } catch (err: any) {
      showToast(err?.error || 'Erreur lors de l\'ajout des points', 'error');
    } finally {
      setPointsSubmitting(false);
    }
  };

  // ── Redeem Reward ──
  const openRedeemModal = async () => {
    try {
      const rewardsList = await api.getRewards();
      setRewards(rewardsList.filter((r: any) => r.disponible && r.pointsRequis <= (client?.points || 0)));
      setShowRedeemModal(true);
    } catch {
      showToast('Erreur lors du chargement des récompenses', 'error');
    }
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !selectedRewardId) return;
    setRedeemSubmitting(true);
    try {
      await api.redeemReward(parseInt(id), parseInt(selectedRewardId));
      const reward = rewards.find(r => r.id === parseInt(selectedRewardId));
      showToast(`Récompense "${reward?.nom}" échangée avec succès !`, 'success');
      setShowRedeemModal(false);
      setSelectedRewardId('');
      loadClient();
    } catch (err: any) {
      showToast(err?.error || 'Erreur lors de l\'échange', 'error');
    } finally {
      setRedeemSubmitting(false);
    }
  };

  // ── Manage Card ──
  const handleManageCard = () => {
    if (!client.carteId) {
      setCardAction('create');
    } else if (client.carteStatut === 'active') {
      setCardAction('deactivate');
    } else {
      setCardAction('activate');
    }
    setConfirmCardOpen(true);
  };

  const handleCardConfirm = async () => {
    setConfirmCardOpen(false);
    try {
      if (cardAction === 'create') {
        await api.createCard(id!);
        showToast('Carte de fidélité créée avec succès !', 'success');
      } else {
        // Need card ID — fetch cards to find it
        const cards = await api.getCards();
        const card = cards.find((c: any) => c.clientId === parseInt(id!));
        if (card) {
          await api.toggleCard(card.id, cardAction === 'activate' ? 'active' : 'inactive');
          showToast(`Carte ${cardAction === 'activate' ? 'réactivée' : 'désactivée'} avec succès !`, 'success');
        } else {
          showToast('Carte non trouvée', 'error');
        }
      }
      loadClient();
    } catch (err: any) {
      showToast(err?.error || 'Erreur lors de la gestion de la carte', 'error');
    }
  };

  const cardConfirmMessages: Record<string, { title: string; message: string; confirmText: string; variant: 'danger' | 'warning' | 'info' | 'success' }> = {
    create: { title: 'Créer une carte de fidélité ?', message: `Une nouvelle carte de fidélité sera créée pour ${client?.prenom} ${client?.nom}.`, confirmText: 'Créer la carte', variant: 'info' },
    activate: { title: 'Réactiver la carte ?', message: `La carte de fidélité de ${client?.prenom} ${client?.nom} sera réactivée.`, confirmText: 'Réactiver', variant: 'success' },
    deactivate: { title: 'Désactiver la carte ?', message: `La carte de fidélité de ${client?.prenom} ${client?.nom} sera désactivée. Le client ne pourra plus accumuler de points.`, confirmText: 'Désactiver', variant: 'warning' },
  };

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-[#6B7280]">Chargement...</p></div>;

  if (!client) {
    return (
      <div className="text-center py-12">
        <p className="text-[#6B7280]">Client non trouvé</p>
        <Button onClick={() => navigate('/clients')} className="mt-4">Retour à la liste</Button>
      </div>
    );
  }

  const niveau = client.niveau || 'Bronze';
  const transactions = client.transactions || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/clients')}><ArrowLeft className="w-5 h-5" /></Button>
        <div>
          <h1 className="text-3xl font-bold text-[#1F2937] mb-2">{client.prenom} {client.nom}</h1>
          <p className="text-[#6B7280]">Détails du client</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardContent className="text-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#1E3A8A] mx-auto mb-4 flex items-center justify-center">
                <span className="text-3xl font-bold text-white">{(client.prenom || '?')[0]}{(client.nom || '?')[0]}</span>
              </div>
              <h2 className="text-xl font-bold text-[#1F2937] mb-1">{client.prenom} {client.nom}</h2>
              <Badge variant={client.statut === 'Actif' ? 'success' : 'danger'}>{client.statut}</Badge>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Informations de contact</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3 text-sm"><Mail className="w-4 h-4 text-[#6B7280]" /><span className="text-[#1F2937]">{client.email}</span></div>
              <div className="flex items-center gap-3 text-sm"><Phone className="w-4 h-4 text-[#6B7280]" /><span className="text-[#1F2937]">{client.telephone}</span></div>
              <div className="flex items-center gap-3 text-sm"><Calendar className="w-4 h-4 text-[#6B7280]" /><span className="text-[#1F2937]">Inscrit le {new Date(client.dateInscription).toLocaleDateString('fr-FR')}</span></div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] text-white">
              <CardContent>
                <div className="flex items-start justify-between mb-4">
                  <CreditCard className="w-8 h-8" />
                  <Badge variant="default" className="bg-white/20 text-white border-white/30">{niveau}</Badge>
                </div>
                <p className="text-sm opacity-90 mb-1">Numéro de carte</p>
                <p className="font-mono text-lg font-semibold">{client.carteId || '—'}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <div className="flex items-start justify-between mb-4"><div className="p-2 bg-blue-100 rounded-lg"><TrendingUp className="w-6 h-6 text-[#3B82F6]" /></div></div>
                <p className="text-sm text-[#6B7280] mb-1">Solde de points</p>
                <p className="text-3xl font-bold text-[#1F2937]">{client.points || 0}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <div className="flex items-start justify-between mb-4"><div className="p-2 bg-purple-100 rounded-lg"><Award className="w-6 h-6 text-purple-600" /></div></div>
                <p className="text-sm text-[#6B7280] mb-1">Niveau fidélité</p>
                <p className="text-2xl font-bold text-[#1F2937]">{niveau}</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader><CardTitle>Historique des transactions</CardTitle></CardHeader>
            <CardContent>
              {transactions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Motif</TableHead><TableHead>Points</TableHead><TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((t: any) => (
                      <TableRow key={t.id}>
                        <TableCell>{new Date(t.date).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell><Badge variant={t.type === 'Gain' ? 'success' : 'info'}>{t.type}</Badge></TableCell>
                        <TableCell>{t.motif}</TableCell>
                        <TableCell><span className={t.points > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>{t.points > 0 ? '+' : ''}{t.points}</span></TableCell>
                        <TableCell><Badge variant="success">{t.statut}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8 text-[#6B7280]">Aucune transaction pour ce client</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Actions rapides</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary" onClick={() => setShowPointsModal(true)}><TrendingUp className="w-4 h-4" />Ajouter des points</Button>
                <Button variant="secondary" onClick={openRedeemModal}><Gift className="w-4 h-4" />Échanger une récompense</Button>
                <Button variant="outline" onClick={handleManageCard}><CreditCard className="w-4 h-4" />Gérer la carte</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ── Add Points Modal ── */}
      <Modal isOpen={showPointsModal} onClose={() => setShowPointsModal(false)} title="Ajouter des points">
        <form onSubmit={handleAddPoints} className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-xl">
            <p className="text-sm text-blue-700">Client : <strong>{client.prenom} {client.nom}</strong></p>
            <p className="text-sm text-blue-700">Solde actuel : <strong>{client.points || 0} points</strong></p>
          </div>
          <Input label="Nombre de points à ajouter" type="number" placeholder="100" min="1" required value={pointsAmount} onChange={(e) => setPointsAmount(e.target.value)} />
          <TextArea label="Motif" placeholder="Ex: Achat de livres, Bonus fidélité..." rows={3} value={pointsMotif} onChange={(e) => setPointsMotif(e.target.value)} />
          <ModalFooter>
            <Button variant="outline" type="button" onClick={() => setShowPointsModal(false)}>Annuler</Button>
            <Button type="submit" variant="primary" disabled={pointsSubmitting}>{pointsSubmitting ? 'Ajout...' : 'Ajouter les points'}</Button>
          </ModalFooter>
        </form>
      </Modal>

      {/* ── Redeem Reward Modal ── */}
      <Modal isOpen={showRedeemModal} onClose={() => setShowRedeemModal(false)} title="Échanger une récompense">
        <form onSubmit={handleRedeem} className="space-y-4">
          <div className="p-4 bg-purple-50 rounded-xl">
            <p className="text-sm text-purple-700">Client : <strong>{client.prenom} {client.nom}</strong></p>
            <p className="text-sm text-purple-700">Points disponibles : <strong>{client.points || 0} points</strong></p>
          </div>
          {rewards.length > 0 ? (
            <>
              <Select
                label="Choisir une récompense"
                value={selectedRewardId}
                onChange={(e) => setSelectedRewardId(e.target.value)}
                required
                options={[
                  { value: '', label: 'Sélectionner une récompense...' },
                  ...rewards.map(r => ({ value: String(r.id), label: `${r.nom} (${r.pointsRequis} pts)` }))
                ]}
              />
              <ModalFooter>
                <Button variant="outline" type="button" onClick={() => setShowRedeemModal(false)}>Annuler</Button>
                <Button type="submit" variant="secondary" disabled={redeemSubmitting}>{redeemSubmitting ? 'Échange...' : 'Échanger la récompense'}</Button>
              </ModalFooter>
            </>
          ) : (
            <div className="text-center py-6">
              <Gift className="w-12 h-12 text-[#9CA3AF] mx-auto mb-3" />
              <p className="text-[#6B7280]">Aucune récompense disponible pour ce solde de points.</p>
              <Button variant="outline" className="mt-4" type="button" onClick={() => setShowRedeemModal(false)}>Fermer</Button>
            </div>
          )}
        </form>
      </Modal>

      {/* ── Manage Card Confirmation ── */}
      <ConfirmDialog
        isOpen={confirmCardOpen}
        onConfirm={handleCardConfirm}
        onCancel={() => setConfirmCardOpen(false)}
        title={cardConfirmMessages[cardAction]?.title || ''}
        message={cardConfirmMessages[cardAction]?.message || ''}
        confirmText={cardConfirmMessages[cardAction]?.confirmText || 'Confirmer'}
        cancelText="Annuler"
        variant={cardConfirmMessages[cardAction]?.variant || 'info'}
      />
    </div>
  );
}
