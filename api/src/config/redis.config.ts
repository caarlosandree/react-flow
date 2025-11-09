import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis, { RedisOptions } from 'ioredis';

/**
 * Configuração do Redis.
 * 
 * Fornece configuração dinâmica baseada em variáveis de ambiente
 * para conexão com Redis.
 */
@Injectable()
export class RedisConfig {
  constructor(private configService: ConfigService) {}

  /**
   * Cria e retorna as opções de configuração do Redis.
   * 
   * @returns Configuração do Redis
   */
  createRedisOptions(): RedisOptions {
    return {
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
      password: this.configService.get<string>('REDIS_PASSWORD') || undefined,
      db: this.configService.get<number>('REDIS_DB_DEV', 0),
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      enableOfflineQueue: false,
      lazyConnect: true,
    };
  }

  /**
   * Cria uma instância do cliente Redis.
   * 
   * @returns Cliente Redis configurado
   */
  createRedisClient(): Redis {
    return new Redis(this.createRedisOptions());
  }
}

