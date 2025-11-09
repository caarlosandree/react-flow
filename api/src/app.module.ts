import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseConfig } from './config/database.config';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { FlowsModule } from './flows/flows.module';
import { RedisModule } from './redis/redis.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';

/**
 * Módulo raiz da aplicação NestJS.
 * 
 * Configura e importa todos os módulos da aplicação:
 * - ConfigModule: Para gerenciamento de variáveis de ambiente
 * - TypeOrmModule: Para conexão com PostgreSQL
 * - RedisModule: Para cache e gerenciamento de estado
 * - AuthModule: Autenticação e autorização
 * - UsersModule: Gerenciamento de usuários
 * - ProjectsModule: Gerenciamento de projetos/bots
 * - FlowsModule: Gerenciamento de definições de fluxo
 * 
 * Configura guard global JWT para proteger todas as rotas por padrão.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    TypeOrmModule.forRootAsync({
      useClass: DatabaseConfig,
    }),
    RedisModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    FlowsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}

