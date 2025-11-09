import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

/**
 * Serviço de gerenciamento do Redis.
 * 
 * Responsável por:
 * - Gerenciar conexão com Redis
 * - Operações de cache
 * - Gerenciamento de sessões
 * - Gerenciamento de estado de conversas
 */
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis;

  constructor(private configService: ConfigService) {
    const redisConfig = {
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
      password: this.configService.get<string>('REDIS_PASSWORD') || undefined,
      db: this.configService.get<number>('REDIS_DB_DEV', 0),
      lazyConnect: true, // Conecta apenas quando explicitamente solicitado
      retryStrategy: (times: number) => {
        const delay = Math.min(times * 50, 2000);
        return delay;
      },
      maxRetriesPerRequest: 3,
      enableReadyCheck: true,
      enableOfflineQueue: false,
    };

    this.client = new Redis(redisConfig);

    // Event listeners
    this.client.on('connect', () => {
      this.logger.log('Conectando ao Redis...');
    });

    this.client.on('ready', () => {
      this.logger.log('✅ Redis conectado e pronto para uso');
    });

    this.client.on('error', (error) => {
      this.logger.error(`❌ Erro no Redis: ${error.message}`, error.stack);
    });

    this.client.on('close', () => {
      this.logger.warn('Conexão com Redis fechada');
    });

    this.client.on('reconnecting', () => {
      this.logger.log('Reconectando ao Redis...');
    });
  }

  /**
   * Inicializa a conexão com Redis quando o módulo é carregado.
   */
  async onModuleInit() {
    try {
      // Se já estiver conectado, não tenta conectar novamente
      if (this.client.status === 'ready') {
        this.logger.log('Redis já está conectado');
        return;
      }

      // Conecta apenas se não estiver conectando ou conectado
      if (this.client.status === 'end' || this.client.status === 'wait') {
        await this.client.connect();
        this.logger.log('✅ Redis conectado com sucesso');
      }
    } catch (error) {
      this.logger.error('Falha ao conectar ao Redis', error);
      // Não lança erro para não impedir inicialização da aplicação
    }
  }

  /**
   * Fecha a conexão com Redis quando o módulo é destruído.
   */
  async onModuleDestroy() {
    await this.client.quit();
    this.logger.log('Conexão com Redis fechada');
  }

  /**
   * Retorna o cliente Redis.
   * 
   * @returns Cliente Redis
   */
  getClient(): Redis {
    return this.client;
  }

  /**
   * Obtém um valor do cache.
   * 
   * @param key - Chave do cache
   * @returns Valor armazenado ou null se não existir
   */
  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      this.logger.error(`Erro ao obter chave ${key}`, error);
      return null;
    }
  }

  /**
   * Define um valor no cache com TTL opcional.
   * 
   * @param key - Chave do cache
   * @param value - Valor a ser armazenado
   * @param ttlSeconds - Tempo de vida em segundos (opcional)
   */
  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    try {
      const serialized = JSON.stringify(value);
      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, serialized);
      } else {
        await this.client.set(key, serialized);
      }
    } catch (error) {
      this.logger.error(`Erro ao definir chave ${key}`, error);
    }
  }

  /**
   * Remove uma chave do cache.
   * 
   * @param key - Chave a ser removida
   */
  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch (error) {
      this.logger.error(`Erro ao remover chave ${key}`, error);
    }
  }

  /**
   * Remove múltiplas chaves do cache.
   * 
   * @param keys - Array de chaves a serem removidas
   */
  async delMultiple(keys: string[]): Promise<void> {
    if (keys.length === 0) return;
    try {
      await this.client.del(...keys);
    } catch (error) {
      this.logger.error(`Erro ao remover múltiplas chaves`, error);
    }
  }

  /**
   * Verifica se uma chave existe no cache.
   * 
   * @param key - Chave a ser verificada
   * @returns true se a chave existe, false caso contrário
   */
  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      this.logger.error(`Erro ao verificar existência da chave ${key}`, error);
      return false;
    }
  }

  /**
   * Define o tempo de vida de uma chave existente.
   * 
   * @param key - Chave
   * @param ttlSeconds - Tempo de vida em segundos
   */
  async expire(key: string, ttlSeconds: number): Promise<void> {
    try {
      await this.client.expire(key, ttlSeconds);
    } catch (error) {
      this.logger.error(`Erro ao definir TTL da chave ${key}`, error);
    }
  }

  /**
   * Obtém o tempo de vida restante de uma chave.
   * 
   * @param key - Chave
   * @returns TTL em segundos ou -1 se não tiver TTL
   */
  async ttl(key: string): Promise<number> {
    try {
      return await this.client.ttl(key);
    } catch (error) {
      this.logger.error(`Erro ao obter TTL da chave ${key}`, error);
      return -1;
    }
  }

  /**
   * Incrementa um valor numérico no cache.
   * 
   * @param key - Chave
   * @returns Novo valor após incremento
   */
  async increment(key: string): Promise<number> {
    try {
      return await this.client.incr(key);
    } catch (error) {
      this.logger.error(`Erro ao incrementar chave ${key}`, error);
      throw error;
    }
  }

  /**
   * Decrementa um valor numérico no cache.
   * 
   * @param key - Chave
   * @returns Novo valor após decremento
   */
  async decrement(key: string): Promise<number> {
    try {
      return await this.client.decr(key);
    } catch (error) {
      this.logger.error(`Erro ao decrementar chave ${key}`, error);
      throw error;
    }
  }

  /**
   * Busca chaves que correspondem a um padrão.
   * 
   * @param pattern - Padrão de busca (ex: 'session:*')
   * @returns Array de chaves encontradas
   */
  async keys(pattern: string): Promise<string[]> {
    try {
      return await this.client.keys(pattern);
    } catch (error) {
      this.logger.error(`Erro ao buscar chaves com padrão ${pattern}`, error);
      return [];
    }
  }

  /**
   * Obtém múltiplos valores de uma vez.
   * 
   * @param keys - Array de chaves
   * @returns Array de valores (null para chaves não encontradas)
   */
  async mget<T>(keys: string[]): Promise<(T | null)[]> {
    if (keys.length === 0) return [];
    try {
      const values = await this.client.mget(...keys);
      return values.map((value) => (value ? JSON.parse(value) : null));
    } catch (error) {
      this.logger.error('Erro ao obter múltiplas chaves', error);
      return keys.map(() => null);
    }
  }

  /**
   * Define múltiplos valores de uma vez.
   * 
   * @param keyValuePairs - Objeto com chave-valor
   * @param ttlSeconds - TTL opcional para todas as chaves
   */
  async mset(
    keyValuePairs: Record<string, any>,
    ttlSeconds?: number
  ): Promise<void> {
    try {
      const pipeline = this.client.pipeline();
      for (const [key, value] of Object.entries(keyValuePairs)) {
        const serialized = JSON.stringify(value);
        if (ttlSeconds) {
          pipeline.setex(key, ttlSeconds, serialized);
        } else {
          pipeline.set(key, serialized);
        }
      }
      await pipeline.exec();
    } catch (error) {
      this.logger.error('Erro ao definir múltiplas chaves', error);
    }
  }

  /**
   * Obtém informações sobre o Redis (ping, info, etc).
   * 
   * @returns Status da conexão
   */
  async ping(): Promise<string> {
    try {
      return await this.client.ping();
    } catch (error) {
      this.logger.error('Erro ao fazer ping no Redis', error);
      throw error;
    }
  }

  /**
   * Obtém informações do servidor Redis.
   * 
   * @param section - Seção específica de informações (opcional)
   * @returns Informações do servidor
   */
  async info(section?: string): Promise<string> {
    try {
      if (section) {
        return await this.client.info(section);
      }
      return await this.client.info();
    } catch (error) {
      this.logger.error('Erro ao obter informações do Redis', error);
      throw error;
    }
  }
}

