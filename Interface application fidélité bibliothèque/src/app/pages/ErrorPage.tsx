import React from 'react';
import { useNavigate, useRouteError, isRouteErrorResponse } from 'react-router';
import { RefreshCcw, Home, AlertOctagon } from 'lucide-react';
import { Button } from '../components/Button';

export function ErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();

  let errorMessage = "Une erreur inattendue s'est produite.";
  let errorStatus = "500";

  if (isRouteErrorResponse(error)) {
    errorStatus = error.status.toString();
    errorMessage = error.data?.message || error.statusText;
  } else if (error instanceof Error) {
    errorMessage = error.message;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-red-50 p-8 text-center border-b border-red-100">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 text-red-600 rounded-full mb-6">
            <AlertOctagon className="w-10 h-10" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Erreur {errorStatus}</h1>
          <h2 className="text-lg font-medium text-red-800">Oups ! Quelque chose s'est mal passé.</h2>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600 font-mono break-words border border-gray-100">
            {errorMessage}
          </div>

          <p className="text-gray-500 text-sm text-center">
            Veuillez vérifier votre connexion ou réessayer. Si le problème persiste, contactez le support technique.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button 
              onClick={() => window.location.reload()} 
              variant="secondary"
              className="flex-1"
              icon={<RefreshCcw className="w-4 h-4" />}
            >
              Réessayer
            </Button>
            <Button 
              onClick={() => {
                navigate('/');
                window.location.reload();
              }} 
              variant="primary"
              className="flex-1"
              icon={<Home className="w-4 h-4" />}
            >
              Accueil
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
