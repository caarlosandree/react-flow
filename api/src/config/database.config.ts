import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmOptionsFactory, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';

/**
 * Configuração do TypeORM para conexão com PostgreSQL.
 * 
 * Implementa TypeOrmOptionsFactory para fornecer configuração dinâmica
 * baseada em variáveis de ambiente.
 */
@Injectable()
export class DatabaseConfig implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  /**
   * Cria e retorna as opções de configuração do TypeORM.
   * 
   * @returns Configuração do TypeORM com conexão PostgreSQL
   */
  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: 'postgres',
      host: this.configService.get<string>('DATABASE_HOST', 'localhost'),
      port: this.configService.get<number>('DATABASE_PORT', 5432),
      username: this.configService.get<string>('DATABASE_USER', 'postgres'),
      password: this.configService.get<string>('DATABASE_PASSWORD', 'ThaysCF@0308'),
      database: this.configService.get<string>('DATABASE_NAME', 'chatbot_db'),
      entities: [join(__dirname, '..', '**', '*.entity{.ts,.js}')],
      migrations: [join(__dirname, '..', 'migrations', '*.{.ts,.js}')],
      synchronize: false, // Desabilitado - usar migrations
      migrationsRun: false, // Executar migrations manualmente
      logging: this.configService.get<string>('NODE_ENV') === 'development',
      ssl: this.configService.get<string>('NODE_ENV') === 'production' ? {
        rejectUnauthorized: false,
      } : false,
    };
  }
}

