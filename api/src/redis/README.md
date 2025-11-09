# Redis - Documentação

## Visão Geral

O Redis está configurado para uso na plataforma como:
- **Cache de sessão**: Armazenamento temporário de sessões de usuários
- **Gerenciamento de estado de conversas**: Estado ativo das conversas de chatbots
- **Cache geral**: Cache de dados frequentes para melhor performance

## Configuração

### Variáveis de Ambiente

Adicione as seguintes variáveis ao arquivo `.env`:

```env
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=  # Opcional, deixe vazio se não usar senha
```

## Serviços Disponíveis

### RedisService

Serviço principal para operações básicas de cache.

### SessionService

Serviço especializado para gerenciamento de sessões de usuários.

**Padrão de chave:** `session:{userId}`

### ConversationService

Serviço especializado para gerenciamento de estado de conversas ativas.

**Padrão de chave:** `conversation:{conversationId}`

## Padrões de Chave

Para manter consistência, use os seguintes padrões:

- **Sessões:** `session:{userId}`
- **Conversas:** `conversation:{conversationId}`
- **Cache geral:** `cache:{tipo}:{id}`

## TTL (Time To Live)

### Padrões Recomendados

- **Sessões de usuário:** 7 dias (604800 segundos)
- **Conversas ativas:** 24 horas (86400 segundos)
- **Cache de dados:** Variável conforme necessidade

