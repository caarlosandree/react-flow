import axios, { AxiosInstance } from 'axios';
import { config } from 'dotenv';

// Carrega variáveis de ambiente
config();

/**
 * Script de teste para os endpoints da API.
 * 
 * Execute: npx ts-node scripts/test-endpoints.ts
 */
class ApiTester {
  private api: AxiosInstance;
  private baseUrl: string;
  private authToken: string | null = null;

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
   * Log colorido para melhor visualização
   */
  private log(message: string, type: 'info' | 'success' | 'error' | 'warning' = 'info') {
    const colors = {
      info: '\x1b[36m', // Cyan
      success: '\x1b[32m', // Green
      error: '\x1b[31m', // Red
      warning: '\x1b[33m', // Yellow
      reset: '\x1b[0m',
    };
    console.log(`${colors[type]}${message}${colors.reset}`);
  }

  /**
   * Testa o endpoint de health check
   */
  async testHealthCheck() {
    this.log('\n📡 Testando Health Check...', 'info');
    try {
      const response = await this.api.get('/api');
      this.log(`✅ Status: ${response.status}`, 'success');
      this.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`, 'info');
      return true;
    } catch (error: any) {
      this.log(`❌ Erro: ${error.message}`, 'error');
      if (error.response) {
        this.log(`   Status: ${error.response.status}`, 'error');
        this.log(`   Data: ${JSON.stringify(error.response.data, null, 2)}`, 'error');
      }
      return false;
    }
  }

  /**
   * Testa o registro de usuário
   */
  async testRegister() {
    this.log('\n👤 Testando Registro de Usuário...', 'info');
    const testUser = {
      email: `teste${Date.now()}@example.com`,
      name: 'Usuário Teste',
      password: 'senha123',
    };

    try {
      const response = await this.api.post('/api/auth/register', testUser);
      this.log(`✅ Status: ${response.status}`, 'success');
      this.log(`   Usuário criado: ${testUser.email}`, 'success');
      this.log(`   Token recebido: ${response.data.accessToken ? 'Sim' : 'Não'}`, 'info');
      
      if (response.data.accessToken) {
        this.authToken = response.data.accessToken;
        this.api.defaults.headers.common['Authorization'] = `Bearer ${this.authToken}`;
      }
      
      this.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`, 'info');
      return { success: true, user: testUser };
    } catch (error: any) {
      this.log(`❌ Erro: ${error.message}`, 'error');
      if (error.response) {
        this.log(`   Status: ${error.response.status}`, 'error');
        this.log(`   Data: ${JSON.stringify(error.response.data, null, 2)}`, 'error');
      }
      return { success: false };
    }
  }

  /**
   * Testa o login
   */
  async testLogin(email: string, password: string) {
    this.log('\n🔐 Testando Login...', 'info');
    try {
      const response = await this.api.post('/api/auth/login', { email, password });
      this.log(`✅ Status: ${response.status}`, 'success');
      this.log(`   Login bem-sucedido!`, 'success');
      
      if (response.data.accessToken) {
        this.authToken = response.data.accessToken;
        this.api.defaults.headers.common['Authorization'] = `Bearer ${this.authToken}`;
      }
      
      this.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`, 'info');
      return { success: true, token: this.authToken };
    } catch (error: any) {
      this.log(`❌ Erro: ${error.message}`, 'error');
      if (error.response) {
        this.log(`   Status: ${error.response.status}`, 'error');
        this.log(`   Data: ${JSON.stringify(error.response.data, null, 2)}`, 'error');
      }
      return { success: false };
    }
  }

  /**
   * Testa obter perfil do usuário
   */
  async testGetProfile() {
    this.log('\n👤 Testando Obter Perfil...', 'info');
    if (!this.authToken) {
      this.log('⚠️  Token não disponível, pulando teste', 'warning');
      return false;
    }

    try {
      const response = await this.api.get('/api/users/me');
      this.log(`✅ Status: ${response.status}`, 'success');
      this.log(`   Perfil obtido com sucesso!`, 'success');
      this.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`, 'info');
      return true;
    } catch (error: any) {
      this.log(`❌ Erro: ${error.message}`, 'error');
      if (error.response) {
        this.log(`   Status: ${error.response.status}`, 'error');
        this.log(`   Data: ${JSON.stringify(error.response.data, null, 2)}`, 'error');
      }
      return false;
    }
  }

  /**
   * Testa criar projeto
   */
  async testCreateProject() {
    this.log('\n📁 Testando Criar Projeto...', 'info');
    if (!this.authToken) {
      this.log('⚠️  Token não disponível, pulando teste', 'warning');
      return null;
    }

    const project = {
      name: 'Projeto Teste',
      description: 'Descrição do projeto teste',
    };

    try {
      const response = await this.api.post('/api/projects', project);
      this.log(`✅ Status: ${response.status}`, 'success');
      this.log(`   Projeto criado: ${project.name}`, 'success');
      this.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`, 'info');
      return response.data;
    } catch (error: any) {
      this.log(`❌ Erro: ${error.message}`, 'error');
      if (error.response) {
        this.log(`   Status: ${error.response.status}`, 'error');
        this.log(`   Data: ${JSON.stringify(error.response.data, null, 2)}`, 'error');
      }
      return null;
    }
  }

  /**
   * Testa listar projetos
   */
  async testListProjects() {
    this.log('\n📋 Testando Listar Projetos...', 'info');
    if (!this.authToken) {
      this.log('⚠️  Token não disponível, pulando teste', 'warning');
      return false;
    }

    try {
      const response = await this.api.get('/api/projects');
      this.log(`✅ Status: ${response.status}`, 'success');
      this.log(`   Projetos encontrados: ${response.data.length}`, 'success');
      this.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`, 'info');
      return true;
    } catch (error: any) {
      this.log(`❌ Erro: ${error.message}`, 'error');
      if (error.response) {
        this.log(`   Status: ${error.response.status}`, 'error');
        this.log(`   Data: ${JSON.stringify(error.response.data, null, 2)}`, 'error');
      }
      return false;
    }
  }

  /**
   * Executa todos os testes
   */
  async runAllTests() {
    this.log('🚀 Iniciando testes dos endpoints da API...', 'info');
    this.log(`📍 Base URL: ${this.baseUrl}`, 'info');

    // Teste 1: Health Check
    const healthOk = await this.testHealthCheck();
    if (!healthOk) {
      this.log('\n❌ Health check falhou. Verifique se a aplicação está rodando.', 'error');
      return;
    }

    // Teste 2: Registro
    const registerResult = await this.testRegister();
    if (!registerResult.success) {
      this.log('\n⚠️  Registro falhou, tentando login com credenciais existentes...', 'warning');
      // Tenta fazer login com um usuário que pode já existir
      await this.testLogin('teste@example.com', 'senha123');
    }

    // Teste 3: Login (se registro falhou)
    if (!this.authToken && registerResult.success && registerResult.user) {
      await this.testLogin(registerResult.user.email, registerResult.user.password);
    }

    // Teste 4: Obter Perfil
    await this.testGetProfile();

    // Teste 5: Criar Projeto
    const project = await this.testCreateProject();

    // Teste 6: Listar Projetos
    await this.testListProjects();

    this.log('\n✅ Testes concluídos!', 'success');
  }
}

// Executa os testes
const tester = new ApiTester();
tester.runAllTests().catch((error) => {
  console.error('Erro ao executar testes:', error);
  process.exit(1);
});

