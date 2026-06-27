import React from 'react';
import { useNavigate } from 'react-router';
import { Home, AlertCircle } from 'lucide-react';
import { Button } from '../components/Button';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-24 h-24 bg-blue-100 text-blue-600 rounded-full mb-4">
          <AlertCircle className="w-12 h-12" />
        </div>
        
        <h1 className="text-4xl font-bold text-gray-900">404</h1>
        <h2 className="text-xl font-semibold text-gray-700">Page non trouvée</h2>
        
        <p className="text-gray-500">
          Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
        </p>

        <div className="pt-4">
          <Button 
            onClick={() => navigate('/dashboard')} 
            variant="primary"
            className="w-full sm:w-auto"
            icon={<Home className="w-4 h-4" />}
          >
            Retour au tableau de bord
          </Button>
        </div>
      </div>
    </div>
  );
}
