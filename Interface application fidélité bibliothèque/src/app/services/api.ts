/**
 * Service API centralisé pour communiquer avec le backend PHP
 */

const API_BASE = 'http://localhost:8000/api';

async function request(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE}/${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      cache: 'no-store',
      ...options,
    });
    const data = await res.json().catch(() => ({})); // Handle non-JSON responses safely
    if (!res.ok) throw { status: res.status, ...data };
    return data;
  } catch (error: any) {
    // If it's already a formatted error from above (!res.ok), re-throw it
    if (error.status) throw error;
    
    // Otherwise it's likely a network error (server down, no internet)
    throw { 
      status: 503, 
      error: "Erreur réseau : Impossible de contacter le serveur. Veuillez vérifier votre connexion ou réessayer plus tard." 
    };
  }
}

// ── Auth ──
export const api = {
  login: (username: string, password: string) =>
    request('auth.php', { method: 'POST', body: JSON.stringify({ username, password }) }),
  changePassword: (data: any) =>
    request('auth.php', { method: 'PUT', body: JSON.stringify(data) }),

  // ── Dashboard ──
  getDashboard: () => request('dashboard.php'),

  // ── Clients ──
  getClients: () => request('clients.php'),
  getClient: (id: number | string) => request(`clients.php?id=${id}`),
  createClient: (data: { prenom: string; nom: string; email: string; telephone?: string }) =>
    request('clients.php', { method: 'POST', body: JSON.stringify(data) }),
  updateClient: (id: number | string, data: any) =>
    request(`clients.php?id=${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteClient: (id: number | string) =>
    request(`clients.php?id=${id}`, { method: 'DELETE' }),

  // ── Cartes ──
  getCards: () => request('cards.php'),
  createCard: (clientId: number | string) =>
    request('cards.php', { method: 'POST', body: JSON.stringify({ clientId }) }),
  toggleCard: (id: number | string, status: 'active' | 'inactive') =>
    request(`cards.php?id=${id}`, { method: 'PUT', body: JSON.stringify({ status }) }),

  // ── Transactions ──
  getTransactions: (clientId?: number | string) =>
    request(clientId ? `transactions.php?client_id=${clientId}` : 'transactions.php'),
  createTransaction: (data: { client_id: number; transaction_type: string; amount?: number; description?: string; points?: number }) =>
    request('transactions.php', { method: 'POST', body: JSON.stringify(data) }),

  // ── Récompenses ──
  getRewards: () => request('rewards.php'),
  createReward: (data: { nom: string; pointsRequis: number; description?: string; image?: string; stock?: number }) =>
    request('rewards.php', { method: 'POST', body: JSON.stringify(data) }),
  updateReward: (id: number | string, data: any) =>
    request(`rewards.php?id=${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteReward: (id: number | string) =>
    request(`rewards.php?id=${id}`, { method: 'DELETE' }),

  // ── Échanges ──
  getRedemptions: () => request('redemptions.php'),
  redeemReward: (clientId: number, rewardId: number) =>
    request('redemptions.php', { method: 'POST', body: JSON.stringify({ client_id: clientId, reward_id: rewardId }) }),

  // ── Promotions ──
  getPromotions: () => request('promotions.php'),
  sendPromotion: (data: { title: string; message: string; startDate: string; endDate: string }) =>
    request('promotions.php', { method: 'POST', body: JSON.stringify(data) }),

  // ── Paramètres (Settings) ──
  getSettings: () => request('settings.php'),
  updateSettings: (data: Record<string, string>) =>
    request('settings.php', { method: 'POST', body: JSON.stringify(data) }),
};
