-- Script para criar o banco de dados chatbot_db
-- Execute este script como usuário postgres ou com permissões de superusuário

CREATE DATABASE chatbot_db
    WITH 
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'en_US.UTF-8'
    LC_CTYPE = 'en_US.UTF-8'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1;

-- Comentário no banco de dados
COMMENT ON DATABASE chatbot_db IS 'Banco de dados para a plataforma SaaS de chatbots';

