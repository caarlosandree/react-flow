import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { projectsService } from '@/services/projects.service';
import { AppSidebar } from '@/components/AppSidebar';
import type { CreateProjectData, UpdateProjectData } from '@/types';

/**
 * Página de criação/edição de projeto.
 * 
 * Permite criar um novo projeto ou editar um existente.
 */
export function ProjectFormPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const [formData, setFormData] = useState<CreateProjectData>({
    name: '',
    description: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isEditing && id) {
      loadProject(id);
    }
  }, [id, isEditing]);

  /**
   * Carrega os dados do projeto para edição.
   * 
   * @param projectId - ID do projeto
   */
  const loadProject = async (projectId: string) => {
    try {
      setIsLoading(true);
      const project = await projectsService.getById(projectId);
      setFormData({
        name: project.name,
        description: project.description || '',
      });
    } catch (error) {
      console.error('Erro ao carregar projeto:', error);
      setError('Erro ao carregar projeto. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Manipula o envio do formulário.
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (isEditing && id) {
        await projectsService.update(id, formData as UpdateProjectData);
      } else {
        await projectsService.create(formData);
      }
      navigate('/app/projects', { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          `Erro ao ${isEditing ? 'atualizar' : 'criar'} projeto. Tente novamente.`
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <AppSidebar />

      {/* Main Content */}
      <div className="lg:ml-64">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <div className="px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {isEditing ? 'Editar Projeto' : 'Novo Projeto'}
                </h1>
                <p className="text-sm text-gray-600 mt-1">
                  {isEditing
                    ? 'Atualize as informações do seu projeto'
                    : 'Crie um novo chatbot para sua plataforma'}
                </p>
              </div>
              <button
                onClick={() => navigate('/app/projects')}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </header>

        {/* Form */}
        <div className="px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8">
              {error && (
                <div className="mb-6 rounded-md bg-red-50 p-4">
                  <div className="text-sm text-red-800">{error}</div>
                </div>
              )}

              <div className="space-y-6">
                {/* Nome */}
                <div>
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Nome do Projeto *
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    placeholder="Ex: Chatbot de Suporte"
                  />
                </div>

                {/* Descrição */}
                <div>
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Descrição
                  </label>
                  <textarea
                    id="description"
                    rows={4}
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                    placeholder="Descreva o propósito do seu chatbot..."
                  />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end space-x-4 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => navigate('/app/projects')}
                    className="px-6 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading
                      ? 'Salvando...'
                      : isEditing
                        ? 'Salvar Alterações'
                        : 'Criar Projeto'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

