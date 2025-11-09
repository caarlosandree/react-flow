import axios, { AxiosInstance } from 'axios';
import { config } from 'dotenv';

// Carrega variáveis de ambiente
config();

/**
 * Script para limpar usuários de teste e criar usuário principal.
 */
class UserManager {
  private api: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.API_URL || 'http://localhost:3000';
    this.api = axios.create({
      baseURL: this.baseUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Log colorido
   */
  private log(message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') {
    const colors = {
      info: '\x1b[36m',
      success: '\x1b[32m',
      error: '\x1b[31m',
      warning: '\x1b[33m',
      reset: '\x1b[0m',
    };
    console.log(`${colors[type]}${message}${colors.reset}`);
  }

  /**
   * Faz login e retorna o token
   */
  async login(email: string, password: string): Promise<string | null> {
    try {
      const response = await this.api.post('/api/auth/login', { email, password });
      return response.data.accessToken;
    } catch (error: any) {
      if (error.response?.status === 401) {
        return null; // Credenciais inválidas
      }
      throw error;
    }
  }

  /**
   * Deleta o usuário autenticado
   */
  async deleteUser(token: string): Promise<boolean> {
    try {
      await this.api.delete('/api/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      return true;
    } catch (error: any) {
      this.log(`   Erro: ${error.response?.data?.message || error.message}`, 'error');
      return false;
    }
  }

  /**
   * Cria um novo usuário
   */
  async createUser(email: string, name: string, password: string): Promise<boolean> {
    try {
      const response = await this.api.post('/api/auth/register', {
        email,
        name,
        password,
      });
      this.log(`✅ Usuário criado: ${email}`, 'success');
      this.log(`   ID: ${response.data.user.id}`, 'info');
      return true;
    } catch (error: any) {
      if (error.response?.status === 401 && error.response?.data?.message?.includes('já está em uso')) {
        this.log(`⚠️  Usuário ${email} já existe`, 'warning');
        return false;
      }
      this.log(`❌ Erro ao criar usuário: ${error.response?.data?.message || error.message}`, 'error');
      return false;
    }
  }

  /**
   * Tenta deletar usuários de teste conhecidos
   */
  async deleteTestUsers() {
    this.log('\n🗑️  Tentando deletar usuários de teste...', 'info');
    
    // Lista de emails de teste conhecidos
    const testEmails = [
      'teste@example.com',
      'teste2@example.com',
      'teste3@example.com',
      'teste4@example.com',
    ];

    let deletedCount = 0;
    for (const email of testEmails) {
      this.log(`\n   Tentando deletar: ${email}...`, 'info');
      const token = await this.login(email, 'senha123');
      if (token) {
        const deleted = await this.deleteUser(token);
        if (deleted) {
          this.log(`   ✅ Usuário ${email} deletado`, 'success');
          deletedCount++;
        }
      } else {
        this.log(`   ⚠️  Usuário ${email} não encontrado ou credenciais inválidas`, 'warning');
      }
    }

    this.log(`\n📊 Total de usuários deletados: ${deletedCount}`, 'info');
  }

  /**
   * Cria o usuário principal
   */
  async createMainUser() {
    this.log('\n👤 Criando usuário principal...', 'info');
    const email = 'caarlosandree@gmail.com';
    const name = 'Carlos Andree';
    const password = 'ThaysCF@0308';

    // Tenta deletar se já existir
    this.log(`   Verificando se usuário ${email} já existe...`, 'info');
    const existingToken = await this.login(email, password);
    if (existingToken) {
      this.log(`   ⚠️  Usuário já existe, deletando...`, 'warning');
      await this.deleteUser(existingToken);
      this.log(`   ✅ Usuário antigo deletado`, 'success');
    }

    // Cria o novo usuário
    const created = await this.createUser(email, name, password);
    if (created) {
      this.log(`\n✅ Usuário principal criado com sucesso!`, 'success');
      this.log(`   Email: ${email}`, 'info');
      this.log(`   Senha: ${password}`, 'info');
    }
  }

  /**
   * Executa o processo completo
   */
  async run() {
    this.log('🚀 Iniciando gerenciamento de usuários...', 'info');
    this.log(`📍 Base URL: ${this.baseUrl}`, 'info');

    // Deleta usuários de teste
    await this.deleteTestUsers();

    // Cria usuário principal
    await this.createMainUser();

    this.log('\n✅ Processo concluído!', 'success');
  }
}

// Executa
const manager = new UserManager();
manager.run().catch((error) => {
  console.error('Erro ao executar:', error);
  process.exit(1);
});

