import api from './api';
import type {
  Project,
  CreateProjectData,
  UpdateProjectData,
  Flow,
  CreateFlowData,
  UpdateFlowData,
} from '@/types';

/**
 * Serviço de projetos.
 * 
 * Gerencia operações relacionadas a projetos/bots.
 */
export const projectsService = {
  /**
   * Lista todos os projetos do usuário autenticado.
   * 
   * @returns Lista de projetos
   */
  async getAll(): Promise<Project[]> {
    const response = await api.get<Project[]>('/projects');
    return response.data;
  },

  /**
   * Busca um projeto pelo ID.
   * 
   * @param id - ID do projeto
   * @returns Dados do projeto
   */
  async getById(id: string): Promise<Project> {
    const response = await api.get<Project>(`/projects/${id}`);
    return response.data;
  },

  /**
   * Cria um novo projeto.
   * 
   * @param data - Dados do novo projeto
   * @returns Projeto criado
   */
  async create(data: CreateProjectData): Promise<Project> {
    const response = await api.post<Project>('/projects', data);
    return response.data;
  },

  /**
   * Atualiza um projeto.
   * 
   * @param id - ID do projeto
   * @param data - Dados para atualização
   * @returns Projeto atualizado
   */
  async update(id: string, data: UpdateProjectData): Promise<Project> {
    const response = await api.put<Project>(`/projects/${id}`, data);
    return response.data;
  },

  /**
   * Remove um projeto.
   * 
   * @param id - ID do projeto
   */
  async delete(id: string): Promise<void> {
    await api.delete(`/projects/${id}`);
  },
};

/**
 * Serviço de fluxos.
 * 
 * Gerencia operações relacionadas a definições de fluxo.
 */
export const flowsService = {
  /**
   * Lista todos os fluxos de um projeto.
   * 
   * @param projectId - ID do projeto
   * @returns Lista de fluxos
   */
  async getAll(projectId: string): Promise<Flow[]> {
    const response = await api.get<Flow[]>(`/projects/${projectId}/flows`);
    return response.data;
  },

  /**
   * Busca o fluxo ativo de um projeto.
   * 
   * @param projectId - ID do projeto
   * @returns Fluxo ativo
   */
  async getActive(projectId: string): Promise<Flow> {
    const response = await api.get<Flow>(`/projects/${projectId}/flows/active`);
    return response.data;
  },

  /**
   * Busca um fluxo pelo ID.
   * 
   * @param projectId - ID do projeto
   * @param id - ID do fluxo
   * @returns Dados do fluxo
   */
  async getById(projectId: string, id: string): Promise<Flow> {
    const response = await api.get<Flow>(`/projects/${projectId}/flows/${id}`);
    return response.data;
  },

  /**
   * Cria um novo fluxo para um projeto.
   * 
   * @param projectId - ID do projeto
   * @param data - Dados do novo fluxo
   * @returns Fluxo criado
   */
  async create(projectId: string, data: CreateFlowData): Promise<Flow> {
    const response = await api.post<Flow>(`/projects/${projectId}/flows`, data);
    return response.data;
  },

  /**
   * Atualiza um fluxo.
   * 
   * @param projectId - ID do projeto
   * @param id - ID do fluxo
   * @param data - Dados para atualização
   * @returns Fluxo atualizado
   */
  async update(
    projectId: string,
    id: string,
    data: UpdateFlowData
  ): Promise<Flow> {
    const response = await api.put<Flow>(
      `/projects/${projectId}/flows/${id}`,
      data
    );
    return response.data;
  },

  /**
   * Remove um fluxo.
   * 
   * @param projectId - ID do projeto
   * @param id - ID do fluxo
   */
  async delete(projectId: string, id: string): Promise<void> {
    await api.delete(`/projects/${projectId}/flows/${id}`);
  },
};

