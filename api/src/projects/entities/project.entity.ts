import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Flow } from '../../flows/entities/flow.entity';

/**
 * Entidade de Projeto/Bot.
 * 
 * Representa um projeto de chatbot criado por um usuário.
 * Cada projeto pode ter múltiplas definições de fluxo.
 */
@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true, type: 'text' })
  description: string | null;

  @Column({ default: false })
  isPublished: boolean;

  @Column({ nullable: true, type: 'varchar', length: '500' })
  publishedUrl: string | null;

  @ManyToOne(() => User, (user) => user.projects, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Flow, (flow) => flow.project)
  flows: Flow[];
}

