import { createBrowserRouter, Navigate } from 'react-router';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ClientsPage } from './pages/ClientsPage';
import { ClientDetailPage } from './pages/ClientDetailPage';
import { CartesPage } from './pages/CartesPage';
import { PointsPage } from './pages/PointsPage';
import { RecompensesPage } from './pages/RecompensesPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { ParametresPage } from './pages/ParametresPage';
import { CampagnesPage } from './pages/CampagnesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ErrorPage } from './pages/ErrorPage';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
    errorElement: <ErrorPage />
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/',
        element: <Layout />,
        children: [
          {
            index: true,
            element: <Navigate to="/dashboard" replace />
          },
          {
            path: 'dashboard',
            element: <DashboardPage />
          },
          {
            path: 'clients',
            element: <ClientsPage />
          },
          {
            path: 'clients/:id',
            element: <ClientDetailPage />
          },
          {
            path: 'cartes',
            element: <CartesPage />
          },
          {
            path: 'points',
            element: <PointsPage />
          },
          {
            path: 'recompenses',
            element: <RecompensesPage />
          },
          {
            path: 'transactions',
            element: <TransactionsPage />
          },
          {
            path: 'parametres',
            element: <ParametresPage />
          },
          {
            path: 'campagnes',
            element: <CampagnesPage />
          },
          {
            path: '*',
            element: <NotFoundPage />
          }
        ]
      }
    ]
  }
]);
