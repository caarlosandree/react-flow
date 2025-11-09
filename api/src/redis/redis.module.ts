import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { RedisService } from './redis.service';
import { SessionService } from './session.service';
import { ConversationService } from './conversation.service';

/**
 * Módulo global do Redis.
 * 
 * Fornece serviços de cache e gerenciamento de estado usando Redis.
 * Este módulo é global para estar disponível em toda a aplicação.
 */
@Global()
@Module({
  imports: [ConfigModule],
  providers: [RedisService, SessionService, ConversationService],
  exports: [RedisService, SessionService, ConversationService],
})
export class RedisModule {}

