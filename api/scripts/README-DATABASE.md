# Como Criar o Banco de Dados

## Opção 1: Usando psql (Recomendado)

Execute um dos comandos abaixo no terminal:

```bash
# Se você tem acesso como usuário postgres:
sudo -u postgres psql -c "CREATE DATABASE chatbot_db;"

# Ou conecte-se ao psql e execute:
psql -U postgres
CREATE DATABASE chatbot_db;
\q
```

## Opção 2: Usando o script SQL

Execute o script SQL fornecido:

```bash
sudo -u postgres psql -f scripts/create-database.sql
```

## Opção 3: Usando o script bash (após configurar autenticação)

Se você configurou autenticação adequada, pode executar:

```bash
./scripts/create-database.sh
```

## Verificar se o banco foi criado

```bash
psql -U postgres -l | grep chatbot_db
```

## Configuração de Autenticação PostgreSQL

Se você está tendo problemas de autenticação, você pode:

1. **Configurar autenticação por senha** no arquivo `pg_hba.conf`:
   ```
   local   all   all   md5
   host    all   all   127.0.0.1/32   md5
   ```

2. **Definir senha para o usuário postgres**:
   ```bash
   sudo -u postgres psql
   ALTER USER postgres PASSWORD 'sua_senha';
   ```

3. **Ou criar um usuário específico para o projeto**:
   ```bash
   sudo -u postgres psql
   CREATE USER chatbot_user WITH PASSWORD 'sua_senha';
   CREATE DATABASE chatbot_db OWNER chatbot_user;
   GRANT ALL PRIVILEGES ON DATABASE chatbot_db TO chatbot_user;
   ```

Depois, atualize o arquivo `.env` com as credenciais corretas.

