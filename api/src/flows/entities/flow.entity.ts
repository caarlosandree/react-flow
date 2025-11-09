import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Project } from '../../projects/entities/project.entity';

/**
 * Entidade de Fluxo.
 * 
 * Armazena a definição de fluxo (JSON) do React Flow para um projeto.
 * Cada projeto pode ter múltiplas versões de fluxo.
 */
@Entity('flows')
export class Flow {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'jsonb' })
  definition: Record<string, any>;

  @Column({ default: false })
  isActive: boolean;

  @Column({ nullable: true, type: 'text' })
  version: string | null;

  @ManyToOne(() => Project, (project) => project.flows, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'projectId' })
  project: Project;

  @Column()
  projectId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

