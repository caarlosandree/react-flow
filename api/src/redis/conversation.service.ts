import { Injectable } from '@nestjs/common';
import { RedisService } from './redis.service';

/**
 * Serviço helper para gerenciamento de conversas ativas no Redis.
 * 
 * Fornece métodos específicos para trabalhar com estado de conversas
 * de chatbots em tempo real.
 */
@Injectable()
export class ConversationService {
  private readonly CONVERSATION_PREFIX = 'conversation:';
  private readonly DEFAULT_TTL = 24 * 60 * 60; // 24 horas em segundos

  constructor(private readonly redisService: RedisService) {}

  /**
   * Cria ou atualiza o estado de uma conversa.
   * 
   * @param conversationId - ID único da conversa
   * @param state - Estado da conversa (nó atual, histórico, etc)
   * @param ttlSeconds - Tempo de vida em segundos (padrão: 24 horas)
   */
  async setConversationState(
    conversationId: string,
    state: Record<string, any>,
    ttlSeconds: number = this.DEFAULT_TTL
  ): Promise<void> {
    const key = `${this.CONVERSATION_PREFIX}${conversationId}`;
    await this.redisService.set(key, state, ttlSeconds);
  }

  /**
   * Obtém o estado de uma conversa.
   * 
   * @param conversationId - ID único da conversa
   * @returns Estado da conversa ou null se não existir
   */
  async getConversationState(
    conversationId: string
  ): Promise<Record<string, any> | null> {
    const key = `${this.CONVERSATION_PREFIX}${conversationId}`;
    return await this.redisService.get<Record<string, any>>(key);
  }

  /**
   * Remove o estado de uma conversa.
   * 
   * @param conversationId - ID único da conversa
   */
  async deleteConversationState(conversationId: string): Promise<void> {
    const key = `${this.CONVERSATION_PREFIX}${conversationId}`;
    await this.redisService.del(key);
  }

  /**
   * Atualiza apenas uma propriedade específica do estado da conversa.
   * 
   * @param conversationId - ID único da conversa
   * @param field - Nome do campo a ser atualizado
   * @param value - Novo valor do campo
   * @param ttlSeconds - Tempo de vida em segundos (opcional)
   */
  async updateConversationField(
    conversationId: string,
    field: string,
    value: any,
    ttlSeconds?: number
  ): Promise<void> {
    const currentState = await this.getConversationState(conversationId);
    const newState = {
      ...(currentState || {}),
      [field]: value,
    };
    await this.setConversationState(conversationId, newState, ttlSeconds);
  }

  /**
   * Adiciona uma mensagem ao histórico da conversa.
   * 
   * @param conversationId - ID único da conversa
   * @param message - Mensagem a ser adicionada
   * @param ttlSeconds - Tempo de vida em segundos (opcional)
   */
  async addMessageToHistory(
    conversationId: string,
    message: { role: 'user' | 'bot'; content: string; timestamp: Date },
    ttlSeconds?: number
  ): Promise<void> {
    const currentState = await this.getConversationState(conversationId);
    const history = currentState?.history || [];
    const newState = {
      ...(currentState || {}),
      history: [...history, message],
    };
    await this.setConversationState(conversationId, newState, ttlSeconds);
  }

  /**
   * Obtém o histórico de mensagens de uma conversa.
   * 
   * @param conversationId - ID único da conversa
   * @returns Array de mensagens ou array vazio
   */
  async getConversationHistory(conversationId: string): Promise<any[]> {
    const state = await this.getConversationState(conversationId);
    return state?.history || [];
  }

  /**
   * Verifica se uma conversa existe.
   * 
   * @param conversationId - ID único da conversa
   * @returns true se a conversa existe, false caso contrário
   */
  async conversationExists(conversationId: string): Promise<boolean> {
    const key = `${this.CONVERSATION_PREFIX}${conversationId}`;
    return await this.redisService.exists(key);
  }

  /**
   * Renova o tempo de vida de uma conversa.
   * 
   * @param conversationId - ID único da conversa
   * @param ttlSeconds - Novo tempo de vida em segundos
   */
  async renewConversation(
    conversationId: string,
    ttlSeconds: number = this.DEFAULT_TTL
  ): Promise<void> {
    const key = `${this.CONVERSATION_PREFIX}${conversationId}`;
    await this.redisService.expire(key, ttlSeconds);
  }

  /**
   * Lista todas as conversas ativas (útil para monitoramento).
   * 
   * @returns Array de IDs de conversas ativas
   */
  async listActiveConversations(): Promise<string[]> {
    const keys = await this.redisService.keys(`${this.CONVERSATION_PREFIX}*`);
    return keys.map((key) => key.replace(this.CONVERSATION_PREFIX, ''));
  }
}

