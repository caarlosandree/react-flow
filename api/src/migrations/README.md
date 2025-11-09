# Migrations do Banco de Dados

## Estrutura das Migrations

As migrations foram criadas na seguinte ordem:

1. **1700000000001-CreateUsersTable.ts** - Cria tabela de usuários
2. **1700000000002-CreateProjectsTable.ts** - Cria tabela de projetos (depende de users)
3. **1700000000003-CreateFlowsTable.ts** - Cria tabela de fluxos (depende de projects)

## Comandos Disponíveis

### Executar todas as migrations pendentes
```bash
npm run migration:run
```

### Reverter a última migration
```bash
npm run migration:revert
```

### Gerar uma nova migration automaticamente (baseada nas entidades)
```bash
npm run migration:generate src/migrations/NomeDaMigration
```

### Criar uma migration vazia (para escrever manualmente)
```bash
npm run migration:create src/migrations/NomeDaMigration
```

## Estrutura do Banco de Dados

### Tabela: users
- **id** (uuid, PK)
- **email** (varchar, unique, indexed)
- **password** (varchar)
- **name** (varchar)
- **avatarUrl** (varchar, nullable)
- **isActive** (boolean, default: true, indexed)
- **createdAt** (timestamp)
- **updatedAt** (timestamp)

### Tabela: projects
- **id** (uuid, PK)
- **name** (varchar)
- **description** (text, nullable)
- **isPublished** (boolean, default: false, indexed)
- **publishedUrl** (varchar, nullable)
- **userId** (uuid, FK -> users.id, CASCADE DELETE, indexed)
- **createdAt** (timestamp)
- **updatedAt** (timestamp)

**Índices:**
- IDX_PROJECTS_USER_ID (userId)
- IDX_PROJECTS_IS_PUBLISHED (isPublished)
- IDX_PROJECTS_USER_CREATED (userId, createdAt) - composto

### Tabela: flows
- **id** (uuid, PK)
- **definition** (jsonb) - Armazena o JSON do React Flow
- **isActive** (boolean, default: false)
- **version** (varchar, nullable)
- **projectId** (uuid, FK -> projects.id, CASCADE DELETE, indexed)
- **createdAt** (timestamp)
- **updatedAt** (timestamp)

**Índices:**
- IDX_FLOWS_PROJECT_ID (projectId)
- IDX_FLOWS_PROJECT_ACTIVE (projectId, isActive) - composto
- IDX_FLOWS_DEFINITION_GIN (definition) - GIN index para busca em JSONB
- IDX_FLOWS_PROJECT_CREATED (projectId, createdAt) - composto

## Otimizações Implementadas

1. **Índices únicos** para campos que precisam ser únicos (email)
2. **Índices compostos** para queries frequentes (userId + createdAt, projectId + isActive)
3. **Índice GIN** para busca eficiente em campos JSONB (definition)
4. **Foreign keys com CASCADE DELETE** para manter integridade referencial
5. **Extensão UUID** habilitada para geração de UUIDs nativos

## Notas Importantes

- As migrations devem ser executadas na ordem correta (já numeradas)
- O campo `definition` usa tipo JSONB do PostgreSQL para armazenar o fluxo do React Flow
- Todas as foreign keys têm CASCADE DELETE para manter integridade
- Os timestamps são gerenciados automaticamente pelo PostgreSQL

