import api from './api';
import type { AuthResponse, RegisterData, LoginData, User } from '@/types';

/**
 * Serviço de autenticação.
 * 
 * Gerencia operações relacionadas a autenticação de usuários.
 */
export const authService = {
  /**
   * Registra um novo usuário no sistema.
   * 
   * @param data - Dados do novo usuário
   * @returns Resposta com token JWT e dados do usuário
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  /**
   * Autentica um usuário e retorna token JWT.
   * 
   * @param data - Credenciais de login
   * @returns Resposta com token JWT e dados do usuário
   */
  async login(data: LoginData): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  /**
   * Obtém o perfil do usuário autenticado.
   * 
   * @returns Dados do usuário autenticado
   */
  async getProfile(): Promise<User> {
    const response = await api.get<User>('/users/me');
    return response.data;
  },

  /**
   * Atualiza o perfil do usuário autenticado.
   * 
   * @param data - Dados para atualização
   * @returns Dados atualizados do usuário
   */
  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await api.put<User>('/users/me', data);
    return response.data;
  },

  /**
   * Remove a conta do usuário autenticado.
   */
  async deleteAccount(): Promise<void> {
    await api.delete('/users/me');
  },
};

