import { IsObject, IsOptional, IsBoolean, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * DTO para criação de fluxo.
 */
export class CreateFlowDto {
  @ApiProperty({
    description: 'Definição do fluxo em formato JSON (React Flow)',
    example: {
      nodes: [{ id: '1', type: 'start', position: { x: 0, y: 0 } }],
      edges: [],
    },
  })
  @IsObject()
  definition: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Versão do fluxo',
    example: '1.0.0',
  })
  @IsOptional()
  @IsString()
  version?: string;
}

/**
 * DTO para atualização de fluxo.
 */
export class UpdateFlowDto {
  @ApiPropertyOptional({
    description: 'Definição do fluxo em formato JSON (React Flow)',
    example: {
      nodes: [{ id: '1', type: 'start', position: { x: 0, y: 0 } }],
      edges: [],
    },
  })
  @IsOptional()
  @IsObject()
  definition?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Indica se o fluxo está ativo',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Versão do fluxo',
    example: '1.0.1',
  })
  @IsOptional()
  @IsString()
  version?: string;
}

/**
 * DTO de resposta com informações do fluxo.
 */
export class FlowResponseDto {
  @ApiProperty({
    description: 'ID único do fluxo',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Definição do fluxo em formato JSON',
    example: {
      nodes: [{ id: '1', type: 'start', position: { x: 0, y: 0 } }],
      edges: [],
    },
  })
  definition: Record<string, any>;

  @ApiProperty({
    description: 'Indica se o fluxo está ativo',
    example: false,
  })
  isActive: boolean;

  @ApiPropertyOptional({
    description: 'Versão do fluxo',
    example: '1.0.0',
  })
  version: string | null;

  @ApiProperty({
    description: 'ID do projeto ao qual o fluxo pertence',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  projectId: string;

  @ApiProperty({
    description: 'Data de criação do fluxo',
    example: '2024-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Data da última atualização',
    example: '2024-01-01T00:00:00.000Z',
  })
  updatedAt: Date;
}

