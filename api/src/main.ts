import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

/**
 * Inicializa e configura a aplicação NestJS.
 * 
 * Configura:
 * - Validação global de DTOs
 * - CORS
 * - Swagger/OpenAPI documentation
 * - Prefixo global de API
 * - Filtro global de exceções
 */
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  // Prefixo global para todas as rotas
  app.setGlobalPrefix('api');

  // Filtro global de exceções para capturar e logar todos os erros
  app.useGlobalFilters(new AllExceptionsFilter());

  // Validação global usando class-validator
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  // Configuração CORS
  app.enableCors({
    origin: configService.get('CORS_ORIGIN') || '*',
    credentials: true,
  });

  // Configuração Swagger/OpenAPI
  const swaggerPath = configService.get('SWAGGER_PATH') || 'api/docs';
  const config = new DocumentBuilder()
    .setTitle('ChatBot API - Builder Service')
    .setDescription(
      'API para gerenciamento de usuários, projetos e definições de fluxo de chatbots'
    )
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth'
    )
    .addTag('auth', 'Endpoints de autenticação')
    .addTag('users', 'Endpoints de gerenciamento de usuários')
    .addTag('projects', 'Endpoints de gerenciamento de projetos/bots')
    .addTag('flows', 'Endpoints de gerenciamento de definições de fluxo')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(swaggerPath, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = configService.get('PORT') || 3000;
  await app.listen(port);

  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger documentation: http://localhost:${port}/${swaggerPath}`);
}

bootstrap();

