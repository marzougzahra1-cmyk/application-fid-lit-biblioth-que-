import React, { useState, useEffect } from 'react';
import { Filter, Download, Calendar } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { SearchBar } from '../components/SearchBar';
import { Select } from '../components/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/Table';
import { Badge } from '../components/Badge';
import { api } from '../services/api';

export function TransactionsPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('Tous');
  const [filterStatus, setFilterStatus] = useState('Tous');
  const [loading, setLoading] = useState(true);

  useEffect(() => { api.getTransactions().then(setTransactions).catch(console.error).finally(() => setLoading(false)); }, []);

  const filtered = transactions.filter(t => {
    const matchesSearch = (t.reference || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.clientNom || '').toLowerCase().includes(searchQuery.toLowerCase()) || (t.motif || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'Tous' || t.type === filterType;
    const matchesStatus = filterStatus === 'Tous' || t.statut === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalGains = transactions.filter(t => t.type === 'Gain').reduce((s, t) => s + (t.points || 0), 0);
  const totalEchanges = Math.abs(transactions.filter(t => t.type === 'Échange').reduce((s, t) => s + (t.points || 0), 0));

  if (loading) return <div className="flex items-center justify-center h-64"><p className="text-[#6B7280]">Chargement...</p></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-3xl font-bold text-[#1F2937] mb-2">Transactions</h1><p className="text-[#6B7280]">Historique complet des transactions</p></div>
       
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white"><CardContent><p className="text-sm opacity-90 mb-1">Total des transactions</p><p className="text-4xl font-bold">{transactions.length}</p></CardContent></Card>
        <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white"><CardContent><p className="text-sm opacity-90 mb-1">Points gagnés (total)</p><p className="text-4xl font-bold">+{totalGains.toLocaleString()}</p></CardContent></Card>
        <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white"><CardContent><p className="text-sm opacity-90 mb-1">Points échangés (total)</p><p className="text-4xl font-bold">-{totalEchanges.toLocaleString()}</p></CardContent></Card>
      </div>

      <Card>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2"><SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Rechercher par référence, client, motif..." /></div>
            <Select value={filterType} onChange={(e) => setFilterType(e.target.value)} options={[{ value: 'Tous', label: 'Tous les types' }, { value: 'Gain', label: 'Gains' }, { value: 'Échange', label: 'Échanges' }]} />
            <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} options={[{ value: 'Tous', label: 'Tous les statuts' }, { value: 'Complété', label: 'Complété' }, { value: 'En attente', label: 'En attente' }, { value: 'Annulé', label: 'Annulé' }]} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><div className="flex items-center justify-between"><CardTitle>Liste des transactions ({filtered.length})</CardTitle><Button variant="outline" size="sm"><Filter className="w-4 h-4" />Plus de filtres</Button></div></CardHeader>
        <CardContent padding={false}>
          <Table>
            <TableHeader><TableRow><TableHead>Référence</TableHead><TableHead>Client</TableHead><TableHead>Date</TableHead><TableHead>Type</TableHead><TableHead>Motif</TableHead><TableHead>Points</TableHead><TableHead>Statut</TableHead></TableRow></TableHeader>
            <TableBody>
              {filtered.map((t) => (
                <TableRow key={t.id}>
                  <TableCell><span className="font-mono font-medium text-[#3B82F6]">{t.reference}</span></TableCell>
                  <TableCell><div><div className="font-medium">{t.clientNom}</div><div className="text-xs text-[#9CA3AF]">ID: {t.clientId}</div></div></TableCell>
                  <TableCell><div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-[#9CA3AF]" />{new Date(t.date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' })}</div></TableCell>
                  <TableCell><Badge variant={t.type === 'Gain' ? 'success' : 'info'}>{t.type}</Badge></TableCell>
                  <TableCell className="max-w-xs truncate">{t.motif}</TableCell>
                  <TableCell><span className={`font-bold text-lg ${t.points > 0 ? 'text-green-600' : 'text-red-600'}`}>{t.points > 0 ? '+' : ''}{t.points}</span></TableCell>
                  <TableCell><Badge variant={t.statut === 'Complété' ? 'success' : t.statut === 'En attente' ? 'warning' : 'danger'}>{t.statut}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#6B7280]">Affichage de {filtered.length} transaction(s)</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
