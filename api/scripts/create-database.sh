#!/bin/bash

# Script para criar o banco de dados chatbot_db
# Uso: ./scripts/create-database.sh

# Cores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${YELLOW}🚀 Criando banco de dados chatbot_db...${NC}"

# Verifica se o psql está instalado
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ psql não encontrado. Por favor, instale o PostgreSQL client.${NC}"
    exit 1
fi

# Variáveis de ambiente (pode ser sobrescrito por .env)
DB_HOST=${DATABASE_HOST:-localhost}
DB_PORT=${DATABASE_PORT:-5432}
DB_USER=${DATABASE_USER:-postgres}
DB_NAME=${DATABASE_NAME:-chatbot_db}

echo -e "${YELLOW}Conectando ao PostgreSQL...${NC}"
echo -e "Host: ${DB_HOST}"
echo -e "Port: ${DB_PORT}"
echo -e "User: ${DB_USER}"
echo -e "Database: ${DB_NAME}"
echo ""

# Cria o banco de dados
psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "CREATE DATABASE $DB_NAME;" 2>/dev/null

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Banco de dados '$DB_NAME' criado com sucesso!${NC}"
else
    # Verifica se o banco já existe
    psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -c "SELECT 1 FROM pg_database WHERE datname='$DB_NAME';" | grep -q 1
    if [ $? -eq 0 ]; then
        echo -e "${YELLOW}⚠️  Banco de dados '$DB_NAME' já existe.${NC}"
    else
        echo -e "${RED}❌ Erro ao criar banco de dados. Verifique suas credenciais PostgreSQL.${NC}"
        exit 1
    fi
fi

echo ""
echo -e "${GREEN}✨ Pronto! Você pode executar a aplicação agora.${NC}"

