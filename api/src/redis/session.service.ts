import { Injectable } from '@nestjs/common';
import { RedisService } from './redis.service';

/**
 * Serviço helper para gerenciamento de sessões no Redis.
 * 
 * Fornece métodos específicos para trabalhar com sessões de usuários,
 * usando padrões de chave consistentes.
 */
@Injectable()
export class SessionService {
  private readonly SESSION_PREFIX = 'session:';
  private readonly DEFAULT_TTL = 7 * 24 * 60 * 60; // 7 dias em segundos

  constructor(private readonly redisService: RedisService) {}

  /**
   * Cria ou atualiza uma sessão de usuário.
   * 
   * @param userId - ID do usuário
   * @param sessionData - Dados da sessão
   * @param ttlSeconds - Tempo de vida em segundos (padrão: 7 dias)
   */
  async setSession(
    userId: string,
    sessionData: Record<string, any>,
    ttlSeconds: number = this.DEFAULT_TTL
  ): Promise<void> {
    const key = `${this.SESSION_PREFIX}${userId}`;
    await this.redisService.set(key, sessionData, ttlSeconds);
  }

  /**
   * Obtém dados de uma sessão de usuário.
   * 
   * @param userId - ID do usuário
   * @returns Dados da sessão ou null se não existir
   */
  async getSession(userId: string): Promise<Record<string, any> | null> {
    const key = `${this.SESSION_PREFIX}${userId}`;
    return await this.redisService.get<Record<string, any>>(key);
  }

  /**
   * Remove uma sessão de usuário.
   * 
   * @param userId - ID do usuário
   */
  async deleteSession(userId: string): Promise<void> {
    const key = `${this.SESSION_PREFIX}${userId}`;
    await this.redisService.del(key);
  }

  /**
   * Verifica se uma sessão existe.
   * 
   * @param userId - ID do usuário
   * @returns true se a sessão existe, false caso contrário
   */
  async sessionExists(userId: string): Promise<boolean> {
    const key = `${this.SESSION_PREFIX}${userId}`;
    return await this.redisService.exists(key);
  }

  /**
   * Renova o tempo de vida de uma sessão.
   * 
   * @param userId - ID do usuário
   * @param ttlSeconds - Novo tempo de vida em segundos
   */
  async renewSession(userId: string, ttlSeconds: number = this.DEFAULT_TTL): Promise<void> {
    const key = `${this.SESSION_PREFIX}${userId}`;
    await this.redisService.expire(key, ttlSeconds);
  }
}

