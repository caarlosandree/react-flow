import { Injectable } from '@nestjs/common';
import { RedisService } from './redis/redis.service';

/**
 * Serviço raiz da aplicação.
 * 
 * Fornece métodos utilitários e informações básicas sobre a aplicação.
 */
@Injectable()
export class AppService {
  constructor(private readonly redisService: RedisService) {}

  /**
   * Retorna informações de health check da API.
   * 
   * @returns Objeto com informações sobre o status da API
   */
  async getHealth() {
    let redisStatus = 'unknown';
    try {
      await this.redisService.ping();
      redisStatus = 'connected';
    } catch (error) {
      redisStatus = 'disconnected';
    }

    return {
      status: 'ok',
      service: 'ChatBot API - Builder Service',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      redis: {
        status: redisStatus,
      },
    };
  }
}

