import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth.store';
import { PublicLayout } from '@/components/layouts/PublicLayout';
import { AppLayout } from '@/components/layouts/AppLayout';
import { HomePage } from '@/pages/Home';
import { LoginPage } from '@/pages/Login';
import { RegisterPage } from '@/pages/Register';
import { DashboardPage } from '@/app/Dashboard';
import { ProjectsPage } from '@/app/Projects';
import { ProjectFormPage } from '@/app/ProjectForm';
import { ProjectDetailsPage } from '@/app/ProjectDetails';
import { FlowBuilderPage } from '@/app/FlowBuilder';

/**
 * Componente raiz da aplicação.
 * 
 * Configura todas as rotas da aplicação e gerencia autenticação inicial.
 */
function App() {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    // Verifica autenticação ao carregar a aplicação
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Rotas públicas */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Rotas privadas (painel de controle) */}
        <Route path="/app" element={<AppLayout />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/new" element={<ProjectFormPage />} />
          <Route path="projects/:id" element={<ProjectDetailsPage />} />
          <Route path="projects/:id/edit" element={<ProjectFormPage />} />
          <Route path="projects/:id/builder" element={<FlowBuilderPage />} />
          <Route index element={<Navigate to="/app/dashboard" replace />} />
        </Route>

        {/* Rota padrão - redireciona para home */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
