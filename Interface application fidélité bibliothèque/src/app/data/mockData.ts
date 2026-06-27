export interface Client {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  dateInscription: string;
  photo?: string;
  carteId: string;
  points: number;
  niveau: 'Bronze' | 'Argent' | 'Or' | 'Platine';
  statut: 'Actif' | 'Inactif';
}

export interface CarteFidelite {
  id: string;
  numero: string;
  clientId: string;
  dateCreation: string;
  statut: 'Active' | 'Désactivée';
}

export interface Transaction {
  id: string;
  reference: string;
  clientId: string;
  clientNom: string;
  date: string;
  type: 'Gain' | 'Échange';
  points: number;
  motif: string;
  statut: 'Complété' | 'En attente' | 'Annulé';
}

export interface Recompense {
  id: string;
  nom: string;
  description: string;
  pointsRequis: number;
  image: string;
  disponible: boolean;
  stock: number;
}

export const mockClients: Client[] = [
  {
    id: '1',
    nom: 'Martin',
    prenom: 'Sophie',
    email: 'sophie.martin@email.com',
    telephone: '06 12 34 56 78',
    dateInscription: '2024-01-15',
    carteId: 'C001',
    points: 1250,
    niveau: 'Or',
    statut: 'Actif'
  },
  {
    id: '2',
    nom: 'Dubois',
    prenom: 'Pierre',
    email: 'pierre.dubois@email.com',
    telephone: '06 23 45 67 89',
    dateInscription: '2024-02-20',
    carteId: 'C002',
    points: 850,
    niveau: 'Argent',
    statut: 'Actif'
  },
  {
    id: '3',
    nom: 'Lefebvre',
    prenom: 'Marie',
    email: 'marie.lefebvre@email.com',
    telephone: '06 34 56 78 90',
    dateInscription: '2024-03-10',
    carteId: 'C003',
    points: 2100,
    niveau: 'Platine',
    statut: 'Actif'
  },
  {
    id: '4',
    nom: 'Moreau',
    prenom: 'Lucas',
    email: 'lucas.moreau@email.com',
    telephone: '06 45 67 89 01',
    dateInscription: '2024-04-05',
    carteId: 'C004',
    points: 350,
    niveau: 'Bronze',
    statut: 'Actif'
  },
  {
    id: '5',
    nom: 'Laurent',
    prenom: 'Emma',
    email: 'emma.laurent@email.com',
    telephone: '06 56 78 90 12',
    dateInscription: '2024-05-12',
    carteId: 'C005',
    points: 920,
    niveau: 'Argent',
    statut: 'Actif'
  }
];

export const mockCartes: CarteFidelite[] = [
  { id: 'C001', numero: 'LIB-2024-001', clientId: '1', dateCreation: '2024-01-15', statut: 'Active' },
  { id: 'C002', numero: 'LIB-2024-002', clientId: '2', dateCreation: '2024-02-20', statut: 'Active' },
  { id: 'C003', numero: 'LIB-2024-003', clientId: '3', dateCreation: '2024-03-10', statut: 'Active' },
  { id: 'C004', numero: 'LIB-2024-004', clientId: '4', dateCreation: '2024-04-05', statut: 'Active' },
  { id: 'C005', numero: 'LIB-2024-005', clientId: '5', dateCreation: '2024-05-12', statut: 'Active' }
];

export const mockTransactions: Transaction[] = [
  {
    id: 'T001',
    reference: 'TRX-2024-001',
    clientId: '1',
    clientNom: 'Sophie Martin',
    date: '2026-06-10',
    type: 'Gain',
    points: 150,
    motif: 'Achat de livres',
    statut: 'Complété'
  },
  {
    id: 'T002',
    reference: 'TRX-2024-002',
    clientId: '3',
    clientNom: 'Marie Lefebvre',
    date: '2026-06-09',
    type: 'Échange',
    points: -200,
    motif: 'Réduction 10€',
    statut: 'Complété'
  },
  {
    id: 'T003',
    reference: 'TRX-2024-003',
    clientId: '2',
    clientNom: 'Pierre Dubois',
    date: '2026-06-08',
    type: 'Gain',
    points: 100,
    motif: 'Achat de livres',
    statut: 'Complété'
  },
  {
    id: 'T004',
    reference: 'TRX-2024-004',
    clientId: '5',
    clientNom: 'Emma Laurent',
    date: '2026-06-07',
    type: 'Gain',
    points: 75,
    motif: 'Achat de livres',
    statut: 'Complété'
  },
  {
    id: 'T005',
    reference: 'TRX-2024-005',
    clientId: '1',
    clientNom: 'Sophie Martin',
    date: '2026-06-06',
    type: 'Échange',
    points: -100,
    motif: 'Livre gratuit',
    statut: 'Complété'
  }
];

export const mockRecompenses: Recompense[] = [
  {
    id: 'R001',
    nom: 'Réduction 5€',
    description: 'Bénéficiez d\'une réduction de 5€ sur votre prochain achat',
    pointsRequis: 100,
    image: 'https://images.unsplash.com/photo-1607827448387-a67db1383b59?w=400',
    disponible: true,
    stock: 50
  },
  {
    id: 'R002',
    nom: 'Livre gratuit',
    description: 'Un livre de votre choix jusqu\'à 15€',
    pointsRequis: 200,
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400',
    disponible: true,
    stock: 30
  },
  {
    id: 'R003',
    nom: 'Marque-page premium',
    description: 'Un magnifique marque-page en cuir',
    pointsRequis: 50,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400',
    disponible: true,
    stock: 100
  },
  {
    id: 'R004',
    nom: 'Réduction 10€',
    description: 'Réduction de 10€ sur votre prochain achat',
    pointsRequis: 180,
    image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=400',
    disponible: true,
    stock: 40
  },
  {
    id: 'R005',
    nom: 'Tote bag exclusif',
    description: 'Sac en toile avec le logo de la bibliothèque',
    pointsRequis: 150,
    image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400',
    disponible: true,
    stock: 25
  },
  {
    id: 'R006',
    nom: 'Abonnement 1 mois',
    description: 'Emprunts illimités pendant 1 mois',
    pointsRequis: 300,
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400',
    disponible: true,
    stock: 20
  }
];

export const mockStats = {
  totalClients: 156,
  pointsDistribues: 45820,
  recompensesEchangees: 89,
  transactionsMois: 234
};

export const mockChartData = {
  evolutionPoints: [
    { mois: 'Jan', points: 3200 },
    { mois: 'Fév', points: 3800 },
    { mois: 'Mar', points: 4200 },
    { mois: 'Avr', points: 3900 },
    { mois: 'Mai', points: 4500 },
    { mois: 'Juin', points: 5100 }
  ],
  activiteMensuelle: [
    { mois: 'Jan', gains: 35, echanges: 12 },
    { mois: 'Fév', gains: 42, echanges: 15 },
    { mois: 'Mar', gains: 48, echanges: 18 },
    { mois: 'Avr', gains: 38, echanges: 14 },
    { mois: 'Mai', gains: 52, echanges: 20 },
    { mois: 'Juin', gains: 58, echanges: 22 }
  ],
  repartitionRecompenses: [
    { nom: 'Réduction 5€', valeur: 35 },
    { nom: 'Livre gratuit', valeur: 25 },
    { nom: 'Marque-page', valeur: 20 },
    { nom: 'Réduction 10€', valeur: 12 },
    { nom: 'Autres', valeur: 8 }
  ]
};
