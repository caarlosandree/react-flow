import { IsString, IsOptional, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO para criação de projeto.
 */
export class CreateProjectDto {
  @ApiProperty({
    description: 'Nome do projeto',
    example: 'Chatbot de Suporte',
  })
  @IsString()
  name: string;

  @ApiPropertyOptional({
    description: 'Descrição do projeto',
    example: 'Chatbot para atendimento ao cliente',
  })
  @IsOptional()
  @IsString()
  description?: string;
}

/**
 * DTO para atualização de projeto.
 */
export class UpdateProjectDto {
  @ApiPropertyOptional({
    description: 'Nome do projeto',
    example: 'Chatbot de Suporte Atualizado',
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Descrição do projeto',
    example: 'Chatbot atualizado para atendimento ao cliente',
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Indica se o projeto está publicado',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isPublished?: boolean;

  @ApiPropertyOptional({
    description: 'URL pública do projeto publicado',
    example: 'https://chatbot.example.com/my-bot',
  })
  @IsOptional()
  @IsString()
  publishedUrl?: string;
}

/**
 * DTO de resposta com informações do projeto.
 */
export class ProjectResponseDto {
  @ApiProperty({
    description: 'ID único do projeto',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Nome do projeto',
    example: 'Chatbot de Suporte',
  })
  name: string;

  @ApiPropertyOptional({
    description: 'Descrição do projeto',
    example: 'Chatbot para atendimento ao cliente',
  })
  description: string | null;

  @ApiProperty({
    description: 'Indica se o projeto está publicado',
    example: false,
  })
  isPublished: boolean;

  @ApiPropertyOptional({
    description: 'URL pública do projeto publicado',
    example: 'https://chatbot.example.com/my-bot',
  })
  publishedUrl: string | null;

  @ApiProperty({
    description: 'ID do usuário proprietário',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  userId: string;

  @ApiProperty({
    description: 'Data de criação do projeto',
    example: '2024-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data da última atualização',
    example: '2024-01-01T00:00:00.000Z',
  })
  updatedAt: Date;
}

