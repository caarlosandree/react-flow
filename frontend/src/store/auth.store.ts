import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { authService } from '@/services/auth.service';

/**
 * Estado da autenticação.
 */
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

/**
 * Ações da autenticação.
 */
interface AuthActions {
  login: (token: string, user: User) => void;
  logout: () => void;
  setUser: (user: User) => void;
  checkAuth: () => Promise<void>;
}

/**
 * Store de autenticação usando Zustand.
 * 
 * Gerencia estado de autenticação e persistência no localStorage.
 */
export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set) => ({
      // Estado inicial
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      /**
       * Realiza login e atualiza o estado.
       * 
       * @param token - Token JWT
       * @param user - Dados do usuário
       */
      login: (token: string, user: User) => {
        localStorage.setItem('accessToken', token);
        set({
          token,
          user,
          isAuthenticated: true,
        });
      },

      /**
       * Realiza logout e limpa o estado.
       */
      logout: () => {
        localStorage.removeItem('accessToken');
        set({
          token: null,
          user: null,
          isAuthenticated: false,
        });
      },

      /**
       * Atualiza os dados do usuário no estado.
       * 
       * @param user - Novos dados do usuário
       */
      setUser: (user: User) => {
        set({ user });
      },

      /**
       * Verifica se o usuário está autenticado e atualiza o estado.
       */
      checkAuth: async () => {
        const token = localStorage.getItem('accessToken');
        if (!token) {
          set({
            token: null,
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
          return;
        }

        set({ isLoading: true });
        try {
          const user = await authService.getProfile();
          set({
            token,
            user,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          localStorage.removeItem('accessToken');
          set({
            token: null,
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

