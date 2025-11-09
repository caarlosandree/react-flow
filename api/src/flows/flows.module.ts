import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FlowsController } from './flows.controller';
import { FlowsService } from './flows.service';
import { Flow } from './entities/flow.entity';
import { Project } from '../projects/entities/project.entity';

/**
 * Módulo de gerenciamento de fluxos.
 * 
 * Fornece endpoints para operações CRUD de definições de fluxo (JSON do React Flow).
 */
@Module({
  imports: [TypeOrmModule.forFeature([Flow, Project])],
  controllers: [FlowsController],
  providers: [FlowsService],
  exports: [FlowsService],
})
export class FlowsModule {}

