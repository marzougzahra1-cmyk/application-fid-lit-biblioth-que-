import React, { useEffect, useState } from 'react';
import { Users, Coins, Gift, Receipt } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { StatCard } from '../components/StatCard';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/Table';
import { Badge } from '../components/Badge';
import { api } from '../services/api';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function DashboardPage() {
  const [stats, setStats] = useState({ totalClients: 0, pointsDistribues: 0, recompensesEchangees: 0, transactionsMois: 0 });
  const [chartData, setChartData] = useState({ evolutionPoints: [], activiteMensuelle: [], repartitionRecompenses: [] });
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getDashboard().then((data) => {
      setStats(data.stats);
      setChartData(data.chartData);
      setRecentTransactions(data.recentTransactions || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><p className="text-[#6B7280]">Chargement...</p></div>;
  }

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-[#1F2937] mb-2">Tableau de bord</h1>
        <p className="text-[#6B7280]">Vue d'ensemble de votre programme de fidélité</p>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Nombre total de clients" value={stats.totalClients} icon={<Users className="w-6 h-6" />} trend={{ value: 12, isPositive: true }} />
        <StatCard title="Points distribués" value={stats.pointsDistribues.toLocaleString()} icon={<Coins className="w-6 h-6" />} trend={{ value: 8, isPositive: true }} />
        <StatCard title="Récompenses échangées" value={stats.recompensesEchangees} icon={<Gift className="w-6 h-6" />} trend={{ value: 5, isPositive: true }} />
        <StatCard title="Transactions du mois" value={stats.transactionsMois} icon={<Receipt className="w-6 h-6" />} trend={{ value: 15, isPositive: true }} />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Évolution des points distribués</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData.evolutionPoints}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="mois" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend />
                <Line type="monotone" dataKey="points" stroke="#3B82F6" strokeWidth={3} name="Points" dot={{ fill: '#3B82F6', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Activité mensuelle</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData.activiteMensuelle}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="mois" stroke="#6B7280" />
                <YAxis stroke="#6B7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend />
                <Bar dataKey="gains" fill="#3B82F6" name="Gains" radius={[8, 8, 0, 0]} />
                <Bar dataKey="echanges" fill="#8B5CF6" name="Échanges" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Dernières transactions */}
      <Card>
        <CardHeader><CardTitle>Dernières transactions</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Référence</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Points</TableHead>
                <TableHead>Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactions.map((t: any) => (
                <TableRow key={t.id}>
                  <TableCell className="font-medium">{t.reference}</TableCell>
                  <TableCell>{t.clientNom}</TableCell>
                  <TableCell>{new Date(t.date).toLocaleDateString('fr-FR')}</TableCell>
                  <TableCell><Badge variant={t.type === 'Gain' ? 'success' : 'info'}>{t.type}</Badge></TableCell>
                  <TableCell>
                    <span className={t.points > 0 ? 'text-green-600 font-semibold' : 'text-red-600 font-semibold'}>
                      {t.points > 0 ? '+' : ''}{t.points}
                    </span>
                  </TableCell>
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
