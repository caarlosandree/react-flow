import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projectsService, flowsService } from '@/services/projects.service';
import { AppSidebar } from '@/components/AppSidebar';
import type { Project, Flow } from '@/types';

/**
 * Página de detalhes do projeto.
 * 
 * Exibe informações do projeto e permite gerenciar fluxos.
 */
export function ProjectDetailsPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [activeFlow, setActiveFlow] = useState<Flow | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadProjectData(id);
    }
  }, [id]);

  /**
   * Carrega os dados do projeto e do fluxo ativo.
   * 
   * @param projectId - ID do projeto
   */
  const loadProjectData = async (projectId: string) => {
    try {
      setIsLoading(true);
      setError(null);

      const [projectData, flowData] = await Promise.all([
        projectsService.getById(projectId),
        flowsService.getActive(projectId).catch(() => null),
      ]);

      setProject(projectData);
      setActiveFlow(flowData);
    } catch (err: any) {
      console.error('Erro ao carregar projeto:', err);
      setError(
        err.response?.data?.message || 'Erro ao carregar projeto. Tente novamente.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Alterna o status de publicação do projeto.
   */
  const handleTogglePublish = async () => {
    if (!project || !id) return;

    try {
      const updated = await projectsService.update(id, {
        isPublished: !project.isPublished,
      });
      setProject(updated);
    } catch (err: any) {
      console.error('Erro ao atualizar projeto:', err);
      alert('Erro ao atualizar projeto. Tente novamente.');
    }
  };

  /**
   * Remove o projeto.
   */
  const handleDelete = async () => {
    if (!id) return;

    if (!confirm('Tem certeza que deseja excluir este projeto?')) {
      return;
    }

    try {
      await projectsService.delete(id);
      navigate('/app/projects', { replace: true });
    } catch (err: any) {
      console.error('Erro ao excluir projeto:', err);
      alert('Erro ao excluir projeto. Tente novamente.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-500">Carregando projeto...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg font-medium text-gray-900 mb-2">
            {error || 'Projeto não encontrado'}
          </p>
          <button
            onClick={() => navigate('/app/projects')}
            className="text-blue-600 hover:text-blue-700"
          >
            Voltar para projetos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AppSidebar />

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => navigate('/app/projects')}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 19l-7-7 7-7"
                      />
                    </svg>
                  </button>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {project.name}
                  </h1>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      project.isPublished
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {project.isPublished ? 'Publicado' : 'Rascunho'}
                  </span>
                </div>
                {project.description && (
                  <p className="text-sm text-gray-600 mt-2 ml-9">
                    {project.description}
                  </p>
                )}
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate(`/app/projects/${id}/edit`)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={handleTogglePublish}
                  className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                    project.isPublished
                      ? 'bg-gray-600 text-white hover:bg-gray-700'
                      : 'bg-green-600 text-white hover:bg-green-700'
                  }`}
                >
                  {project.isPublished ? 'Despublicar' : 'Publicar'}
                </button>
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 text-sm font-medium text-red-600 bg-white border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                >
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <div className="px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Builder Section */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Construtor de Fluxo
                  </h2>
                  <button
                    onClick={() => navigate(`/app/projects/${id}/builder`)}
                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Abrir Construtor
                  </button>
                </div>
                {activeFlow ? (
                  <div className="text-sm text-gray-600">
                    <p>Fluxo ativo configurado</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Versão: {activeFlow.version || 'N/A'} • Última atualização:{' '}
                      {new Date(activeFlow.updatedAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <svg
                      className="mx-auto h-12 w-12 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <h3 className="mt-4 text-sm font-medium text-gray-900">
                      Nenhum fluxo configurado
                    </h3>
                    <p className="mt-2 text-sm text-gray-500">
                      Crie seu primeiro fluxo de conversa usando o construtor visual.
                    </p>
                    <div className="mt-6">
                      <button
                        onClick={() => navigate(`/app/projects/${id}/builder`)}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                      >
                        Criar Fluxo
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar Info */}
            <div className="space-y-6">
              {/* Project Info */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">
                  Informações do Projeto
                </h3>
                <dl className="space-y-3">
                  <div>
                    <dt className="text-xs font-medium text-gray-500">Criado em</dt>
                    <dd className="text-sm text-gray-900 mt-1">
                      {new Date(project.createdAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-gray-500">
                      Última atualização
                    </dt>
                    <dd className="text-sm text-gray-900 mt-1">
                      {new Date(project.updatedAt).toLocaleDateString('pt-BR', {
                        day: '2-digit',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </dd>
                  </div>
                  {project.publishedUrl && (
                    <div>
                      <dt className="text-xs font-medium text-gray-500">URL Pública</dt>
                      <dd className="text-sm text-blue-600 mt-1 break-all">
                        <a
                          href={project.publishedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline"
                        >
                          {project.publishedUrl}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

