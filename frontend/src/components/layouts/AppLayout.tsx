import { Outlet } from 'react-router-dom';
import { ProtectedRoute } from '@/components/ProtectedRoute';

/**
 * Layout para rotas privadas (painel de controle).
 * 
 * Protege todas as rotas filhas com autenticação.
 * O layout específico (sidebar, header) é gerenciado por cada página.
 */
export function AppLayout() {
  return (
    <ProtectedRoute>
      <Outlet />
    </ProtectedRoute>
  );
}
