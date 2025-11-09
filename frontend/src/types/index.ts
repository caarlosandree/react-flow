/**
 * Tipos compartilhados entre frontend e backend.
 * 
 * Mantém sincronização com os DTOs da API.
 */

/**
 * Dados do usuário autenticado.
 */
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Resposta de autenticação.
 */
export interface AuthResponse {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name: string;
  };
}

/**
 * Dados para registro de usuário.
 */
export interface RegisterData {
  email: string;
  name: string;
  password: string;
}

/**
 * Dados para login de usuário.
 */
export interface LoginData {
  email: string;
  password: string;
}

/**
 * Dados de projeto/bot.
 */
export interface Project {
  id: string;
  name: string;
  description: string | null;
  isPublished: boolean;
  publishedUrl: string | null;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Dados para criação de projeto.
 */
export interface CreateProjectData {
  name: string;
  description?: string;
}

/**
 * Dados para atualização de projeto.
 */
export interface UpdateProjectData {
  name?: string;
  description?: string;
  isPublished?: boolean;
  publishedUrl?: string;
}

/**
 * Dados de fluxo (definição do React Flow).
 */
export interface Flow {
  id: string;
  definition: Record<string, any>;
  isActive: boolean;
  version: string | null;
  projectId: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Dados para criação de fluxo.
 */
export interface CreateFlowData {
  definition: Record<string, any>;
  version?: string;
}

/**
 * Dados para atualização de fluxo.
 */
export interface UpdateFlowData {
  definition?: Record<string, any>;
  isActive?: boolean;
  version?: string;
}

