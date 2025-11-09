# Plataforma SaaS de Chatbots

Plataforma SaaS completa para criação e gerenciamento de chatbots automatizados. Permite que usuários criem fluxos de conversação visualmente através de uma interface drag-and-drop e publiquem esses chatbots em seus sites ou aplicativos.

## 📋 Visão Geral

Este projeto é uma solução completa de Software as a Service (SaaS) que oferece:

- **Interface Visual de Construção**: Criação de fluxos de chat através de arrastar e soltar nós
- **Autenticação e Gerenciamento de Usuários**: Sistema completo de autenticação JWT
- **Gerenciamento de Projetos**: CRUD completo para projetos e bots
- **Publicação de Chatbots**: Integração fácil em sites e aplicativos
- **Documentação de API**: Swagger/OpenAPI completo para todos os endpoints

## 🏗️ Arquitetura

O projeto segue uma arquitetura de microsserviços com separação clara de responsabilidades:

### Frontend - SPA Unificado

**Tecnologias:**
- Vite + React (TypeScript)
- React Router DOM para roteamento
- React Flow para construção visual de fluxos
- Zustand para gerenciamento de estado global
- Tailwind CSS para estilização
- Axios para requisições HTTP
- React Query para cache e sincronização de dados

**Estrutura:**
```
frontend/
├── src/
│   ├── pages/          # Páginas públicas (Home, Preços, Blog, Login)
│   ├── app/            # Páginas privadas do painel (Dashboard, Builder, etc.)
│   ├── components/     # Componentes reutilizáveis
│   ├── hooks/          # Custom hooks
│   ├── store/          # Estado global (Zustand)
│   ├── services/       # Serviços de API
│   ├── types/          # TypeScript types/interfaces
│   └── utils/          # Funções utilitárias
```

### Backend - Serviço de API (Builder)

**Tecnologias:**
- NestJS (TypeScript)
- TypeORM para acesso ao banco de dados
- PostgreSQL como banco de dados principal
- Redis para cache e gerenciamento de sessões
- Passport.js para autenticação JWT
- Swagger/OpenAPI para documentação da API
- Bcrypt para hash de senhas

**Estrutura:**
```
api/
├── src/
│   ├── auth/           # Módulo de autenticação
│   ├── users/          # Módulo de usuários
│   ├── projects/       # Módulo de projetos/bots
│   ├── flows/          # Módulo de definições de fluxo
│   ├── redis/          # Serviços Redis (sessão, conversação)
│   ├── common/         # Guards, decorators, interceptors
│   └── config/         # Configurações (banco, Redis)
```

**Endpoints Principais:**
- `/api/auth` - Autenticação (login, registro)
- `/api/users` - Gerenciamento de usuários
- `/api/projects` - CRUD de projetos/bots
- `/api/flows` - Gerenciamento de definições de fluxo
- `/api/docs` - Documentação Swagger interativa

### Banco de Dados

**PostgreSQL:**
- Armazenamento de dados relacionais
- Tabelas: usuários, projetos, definições de fluxo (JSON)
- Migrations para versionamento do schema
- Transações ACID

**Redis:**
- Cache de sessão
- Gerenciamento de estado das conversas ativas
- TTL apropriado para dados em cache
- Keys estruturadas: `session:{userId}`, `conversation:{conversationId}`

### Serviço de Runtime (Executor) - Planejado

**Tecnologias:** Go (Golang)

**Propósito:**
- Alta concorrência e baixa latência
- Gerenciamento de conexões WebSocket
- Execução de lógica de chat em tempo real
- Carregamento de definições de bot do PostgreSQL/Redis

## 🚀 Como Começar

### Pré-requisitos

- Node.js 18+ e npm/yarn/pnpm
- PostgreSQL 14+
- Redis 6+
- Git

### Instalação

1. **Clone o repositório:**
```bash
git clone <repository-url>
cd ChatBot
```

2. **Configure o Backend (API):**
```bash
cd api
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o arquivo .env com suas configurações de banco de dados e Redis

# Execute as migrations
npm run migration:run

# Inicie o servidor de desenvolvimento
npm run start:dev
```

3. **Configure o Frontend:**
```bash
cd frontend
npm install

# Configure as variáveis de ambiente (se necessário)
# O frontend deve apontar para a URL da API

# Inicie o servidor de desenvolvimento
npm run dev
```

### Variáveis de Ambiente

**API (.env):**
```env
# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=seu_usuario
DB_PASSWORD=sua_senha
DB_DATABASE=chatbot_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=seu_jwt_secret_super_seguro
JWT_EXPIRES_IN=24h

# Server
PORT=3000
NODE_ENV=development

# Swagger
SWAGGER_PATH=api/docs
```

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:3000
```

## 📚 Documentação

### API Documentation

A documentação completa da API está disponível em:
- **Swagger UI**: `http://localhost:3000/api/docs` (quando o servidor estiver rodando)

Todos os endpoints estão documentados com:
- Descrições claras
- DTOs com validações
- Exemplos de requisições e respostas
- Tags e agrupamentos lógicos

### Código

O código segue rigorosamente os princípios de **Clean Code**:
- Funções pequenas e focadas em uma única responsabilidade
- Nomes descritivos e expressivos
- Princípios SOLID aplicados consistentemente
- DRY (Don't Repeat Yourself)
- Código autoexplicativo

**Documentação TSDoc:**
- Todas as funções públicas são documentadas com TSDoc
- Hooks customizados têm documentação completa
- Componentes reutilizáveis incluem exemplos de uso
- Tipos complexos e interfaces são documentados

## 🧪 Testes

### Backend
```bash
cd api

# Testes unitários
npm run test

# Testes com cobertura
npm run test:cov

# Testes E2E
npm run test:e2e

# Testes em modo watch
npm run test:watch
```

### Frontend
```bash
cd frontend

# Verificação de tipos
npm run typecheck

# Linting
npm run lint
```

## 🛠️ Scripts Disponíveis

### Backend (API)
- `npm run build` - Compila o projeto
- `npm run start` - Inicia o servidor em produção
- `npm run start:dev` - Inicia o servidor em modo desenvolvimento
- `npm run start:debug` - Inicia o servidor em modo debug
- `npm run lint` - Executa o linter
- `npm run typecheck` - Verifica tipos TypeScript
- `npm run migration:generate` - Gera uma nova migration
- `npm run migration:run` - Executa migrations pendentes
- `npm run migration:revert` - Reverte a última migration

### Frontend
- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Compila para produção
- `npm run preview` - Preview da build de produção
- `npm run lint` - Executa o linter
- `npm run typecheck` - Verifica tipos TypeScript

## 📁 Estrutura do Projeto

```
ChatBot/
├── api/                    # Backend NestJS
│   ├── src/
│   │   ├── auth/          # Autenticação
│   │   ├── users/          # Usuários
│   │   ├── projects/       # Projetos/Bots
│   │   ├── flows/          # Definições de fluxo
│   │   ├── redis/          # Serviços Redis
│   │   ├── common/         # Guards, decorators, interceptors
│   │   └── config/         # Configurações
│   ├── scripts/            # Scripts utilitários
│   └── package.json
│
├── frontend/               # Frontend React
│   ├── src/
│   │   ├── pages/          # Páginas públicas
│   │   ├── app/            # Páginas privadas
│   │   ├── components/     # Componentes reutilizáveis
│   │   ├── hooks/          # Custom hooks
│   │   ├── store/          # Estado global
│   │   ├── services/       # Serviços de API
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utilitários
│   └── package.json
│
├── .cursorrules            # Regras de desenvolvimento
├── .gitignore              # Arquivos ignorados pelo Git
└── README.md               # Este arquivo
```

## 🔒 Segurança

- Validação e sanitização de todas as entradas
- Autenticação JWT com tokens seguros
- Hash de senhas com bcrypt
- Rate limiting implementado
- Proteção de endpoints sensíveis
- Secrets armazenados em variáveis de ambiente
- HTTPS obrigatório em produção

## ⚡ Performance

- Otimização de queries de banco de dados
- Cache com Redis para dados frequentes
- Minimização de payloads de API
- Lazy loading no frontend quando apropriado
- Índices apropriados no PostgreSQL
- Connection pooling configurado

## 🤝 Contribuindo

### Fluxo de Trabalho

1. **Novo Feature:**
   - Criar branch a partir de `main`
   - Implementar no backend (API) primeiro
   - Depois implementar no frontend
   - Testar integração completa
   - Criar PR com descrição detalhada

2. **Bug Fix:**
   - Reproduzir o bug
   - Criar branch de fix
   - Corrigir e testar
   - Verificar impacto em outras áreas
   - Criar PR

### Convenções de Código

- **TypeScript:** Use tipos explícitos, evite `any`
- **Naming:** Use nomes descritivos e consistentes
- **Clean Code:** Siga rigorosamente os princípios de código limpo
- **Documentação:** Use TSDocs para funções públicas, hooks, componentes reutilizáveis
- **Comentários:** Use apenas para explicar o "porquê", não o "o quê"
- **Commits:** Descritivos e atômicos
- **Branches:** Por feature/fix

## 📝 Licença

Este projeto é privado e não possui licença pública.

## 👥 Autores

Equipe de desenvolvimento da plataforma SaaS de Chatbots.

---

**Nota:** Este projeto está em desenvolvimento ativo. Consulte a documentação da API em `/api/docs` para informações detalhadas sobre os endpoints disponíveis.

