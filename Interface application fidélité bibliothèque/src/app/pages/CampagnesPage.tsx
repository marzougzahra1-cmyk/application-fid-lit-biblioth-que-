import React, { useState, useEffect } from 'react';
import { Mail, Send, History, Users, AlertCircle } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import { Button } from '../components/Button';
import { Input, TextArea } from '../components/Input';
import { useToast } from '../components/Toast';
import { api } from '../services/api';

export function CampagnesPage() {
  const { showToast } = useToast();
  const [promoForm, setPromoForm] = useState({ title: '', message: '', startDate: '', endDate: '' });
  const [sendingPromo, setSendingPromo] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const fetchHistory = async () => {
    try {
      const data = await api.getPromotions();
      setHistory(data);
    } catch (err) {
      console.error("Erreur lors de la récupération de l'historique", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSendPromotion = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingPromo(true);
    try {
      const res = await api.sendPromotion(promoForm);
      showToast(`${res.message} (${res.details.sent} envoyés, ${res.details.failed} échoués)`, 'success');
      setPromoForm({ title: '', message: '', startDate: '', endDate: '' });
      fetchHistory(); // Rafraîchir l'historique après l'envoi
    } catch (err: any) {
      showToast(err?.error || "Erreur lors de l'envoi de la promotion", 'error');
    } finally {
      setSendingPromo(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-[#1F2937] mb-2">Promotions</h1>
        <p className="text-[#6B7280]">Créez et envoyez des promotions à vos clients</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#3B82F6]" />
                Nouvelle campagne
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-4" onSubmit={handleSendPromotion}>
                <Input
                  label="Titre de la promotion"
                  placeholder="Ex: Offre de rentrée"
                  value={promoForm.title}
                  onChange={e => setPromoForm({...promoForm, title: e.target.value})}
                  required
                />
                <TextArea
                  label="Message de la promotion"
                  placeholder="Contenu de votre email..."
                  rows={6}
                  value={promoForm.message}
                  onChange={e => setPromoForm({...promoForm, message: e.target.value})}
                  required
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Date de début"
                    type="date"
                    value={promoForm.startDate}
                    onChange={e => setPromoForm({...promoForm, startDate: e.target.value})}
                    required
                  />
                  <Input
                    label="Date de fin"
                    type="date"
                    value={promoForm.endDate}
                    onChange={e => setPromoForm({...promoForm, endDate: e.target.value})}
                    required
                  />
                </div>
                <div className="flex justify-end pt-4 border-t border-[#E5E7EB]">
                  <Button type="submit" variant="primary" disabled={sendingPromo}>
                    <Send className="w-4 h-4 mr-2 inline" />
                    {sendingPromo ? 'Envoi en cours...' : 'Envoyer la promotion par email'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Historique des campagnes */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5 text-[#3B82F6]" />
                Historique des envois
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingHistory ? (
                <div className="flex justify-center py-8"><p className="text-[#6B7280]">Chargement...</p></div>
              ) : history.length === 0 ? (
                <div className="text-center py-8">
                  <Mail className="w-12 h-12 text-[#D1D5DB] mx-auto mb-3" />
                  <p className="text-[#6B7280]">Aucune campagne envoyée</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((promo: any) => (
                    <div key={promo.id} className="p-4 bg-[#F9FAFB] rounded-xl border border-[#E5E7EB]">
                      <h4 className="font-semibold text-[#1F2937] mb-1">{promo.title}</h4>
                      <p className="text-xs text-[#6B7280] mb-3">
                        Envoyée le {new Date(promo.created_at).toLocaleDateString('fr-FR', {
                          day: '2-digit', month: '2-digit', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center text-green-600 font-medium">
                          <Users className="w-4 h-4 mr-1" />
                          {promo.sent_count} reçus
                        </span>
                        {promo.failed_count > 0 && (
                          <span className="flex items-center text-red-500 font-medium">
                            <AlertCircle className="w-4 h-4 mr-1" />
                            {promo.failed_count} échecs
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
