import React, { useState, useEffect } from 'react';
import { Plus, Minus, History } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { Input, Select, TextArea } from '../components/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/Table';
import { Badge } from '../components/Badge';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

export function PointsPage() {
  const { showToast } = useToast();
  const [operationType, setOperationType] = useState<'add' | 'remove'>('add');
  const [clients, setClients] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [pointsAmount, setPointsAmount] = useState('');
  const [motif, setMotif] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = () => {
    Promise.all([api.getClients(), api.getTransactions()])
      .then(([c, t]) => { setClients(c); setTransactions(t); })
      .catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient || !pointsAmount) return;
    setSubmitting(true);
    try {
      const pts = operationType === 'add' ? parseInt(pointsAmount) : -parseInt(pointsAmount);
      await api.createTransaction({
        client_id: parseInt(selectedClient),
        transaction_type: 'purchase',
        amount: 0,
        points: pts,
        description: motif,
      });
      setSelectedClient(''); setPointsAmount(''); setMotif('');
      load();
      showToast('Opération effectuée avec succès !', 'success');
    } catch (err: any) {
      showToast(err?.error || 'Erreur', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Stats from real data
  const totalGains = transactions.filter(t => t.points > 0).reduce((s, t) => s + t.points, 0);
  const totalEchanges = Math.abs(transactions.filter(t => t.points < 0).reduce((s, t) => s + t.points, 0));

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-[#6B7280]">Chargement...</p></div>;

  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold text-[#1F2937] mb-2">Gestion des Points</h1><p className="text-[#6B7280]">Ajoutez ou retirez des points de fidélité</p></div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Nouvelle opération</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setOperationType('add')} className={`p-4 rounded-xl border-2 transition-all ${operationType === 'add' ? 'border-green-500 bg-green-50' : 'border-[#E5E7EB] bg-white'}`}>
                  <Plus className={`w-6 h-6 mx-auto mb-2 ${operationType === 'add' ? 'text-green-600' : 'text-[#6B7280]'}`} />
                  <p className={`text-sm font-medium ${operationType === 'add' ? 'text-green-700' : 'text-[#6B7280]'}`}>Ajouter des points</p>
                </button>
                <button type="button" onClick={() => setOperationType('remove')} className={`p-4 rounded-xl border-2 transition-all ${operationType === 'remove' ? 'border-red-500 bg-red-50' : 'border-[#E5E7EB] bg-white'}`}>
                  <Minus className={`w-6 h-6 mx-auto mb-2 ${operationType === 'remove' ? 'text-red-600' : 'text-[#6B7280]'}`} />
                  <p className={`text-sm font-medium ${operationType === 'remove' ? 'text-red-700' : 'text-[#6B7280]'}`}>Retirer des points</p>
                </button>
              </div>
              <Select label="Sélectionner un client" value={selectedClient} onChange={(e) => setSelectedClient(e.target.value)} required
                options={[{ value: '', label: 'Choisir un client...' }, ...clients.map(c => ({ value: String(c.id), label: `${c.prenom} ${c.nom} - ${c.points} points` }))]} />
              <Input label="Nombre de points" type="number" placeholder="100" min="1" required value={pointsAmount} onChange={(e) => setPointsAmount(e.target.value)} />
              <TextArea label="Motif de l'opération" placeholder="Ex: Achat de livres, Réduction utilisée..." rows={3} required value={motif} onChange={(e) => setMotif(e.target.value)} />
              <div className="flex gap-3 pt-4">
                <Button type="submit" variant={operationType === 'add' ? 'primary' : 'danger'} className="flex-1" disabled={submitting}>
                  {operationType === 'add' ? <><Plus className="w-4 h-4" />{submitting ? 'Ajout...' : 'Ajouter les points'}</> : <><Minus className="w-4 h-4" />{submitting ? 'Retrait...' : 'Retirer les points'}</>}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setSelectedClient(''); setPointsAmount(''); setMotif(''); }}>Annuler</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-gradient-to-br from-[#1E3A8A] to-[#3B82F6] text-white">
            <CardHeader><CardTitle className="text-white">Configuration des points</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div><p className="text-sm opacity-90 mb-1">Points par euro dépensé</p><p className="text-3xl font-bold">10 points</p></div>
              <div className="pt-4 border-t border-white/20">
                <p className="text-sm opacity-90 mb-2">Niveaux de fidélité</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span>Bronze</span><span className="font-semibold">0 - 500 pts</span></div>
                  <div className="flex justify-between"><span>Argent</span><span className="font-semibold">501 - 1000 pts</span></div>
                  <div className="flex justify-between"><span>Or</span><span className="font-semibold">1001 - 2000 pts</span></div>
                  <div className="flex justify-between"><span>Platine</span><span className="font-semibold">2001+ pts</span></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Statistiques rapides</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div><p className="text-sm text-green-700">Points gagnés (total)</p><p className="text-2xl font-bold text-green-800">+{totalGains.toLocaleString()}</p></div>
                <div className="p-3 bg-green-100 rounded-lg"><Plus className="w-6 h-6 text-green-600" /></div>
              </div>
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div><p className="text-sm text-red-700">Points échangés (total)</p><p className="text-2xl font-bold text-red-800">-{totalEchanges.toLocaleString()}</p></div>
                <div className="p-3 bg-red-100 rounded-lg"><Minus className="w-6 h-6 text-red-600" /></div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Historique des opérations</CardTitle>
            <Button variant="outline" size="sm"><History className="w-4 h-4" />Voir tout</Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Date</TableHead><TableHead>Client</TableHead><TableHead>Type</TableHead><TableHead>Motif</TableHead><TableHead>Points</TableHead><TableHead>Statut</TableHead></TableRow></TableHeader>
            <TableBody>
              {transactions.slice(0, 8).map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{new Date(t.date).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell>{t.clientNom}</TableCell>
                  <TableCell><Badge variant={t.type === 'Gain' ? 'success' : 'info'}>{t.type}</Badge></TableCell>
                  <TableCell>{t.motif}</TableCell>
                  <TableCell><span className={t.points > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>{t.points > 0 ? '+' : ''}{t.points}</span></TableCell>
                  <TableCell><Badge variant="success">{t.statut}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
