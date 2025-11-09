import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Project } from './entities/project.entity';
import { CreateProjectDto, UpdateProjectDto, ProjectResponseDto } from './dto/project.dto';
import { User } from '../users/entities/user.entity';

/**
 * Serviço de gerenciamento de projetos.
 * 
 * Responsável por operações CRUD de projetos/bots.
 */
@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>
  ) {}

  /**
   * Cria um novo projeto para o usuário autenticado.
   * 
   * @param createProjectDto - Dados do novo projeto
   * @param user - Usuário autenticado
   * @returns Projeto criado
   */
  async create(
    createProjectDto: CreateProjectDto,
    user: User
  ): Promise<ProjectResponseDto> {
    const project = this.projectRepository.create({
      ...createProjectDto,
      user,
    });

    const savedProject = await this.projectRepository.save(project);

    return this.mapToResponseDto(savedProject);
  }

  /**
   * Lista todos os projetos do usuário autenticado.
   * 
   * @param user - Usuário autenticado
   * @returns Lista de projetos do usuário
   */
  async findAll(user: User): Promise<ProjectResponseDto[]> {
    const projects = await this.projectRepository.find({
      where: { userId: user.id },
      order: { createdAt: 'DESC' },
    });

    return projects.map((project) => this.mapToResponseDto(project));
  }

  /**
   * Busca um projeto pelo ID.
   * 
   * @param id - ID do projeto
   * @param user - Usuário autenticado
   * @returns Projeto encontrado
   * @throws NotFoundException se o projeto não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async findOne(id: string, user: User): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException('Projeto não encontrado');
    }

    if (project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para acessar este projeto');
    }

    return this.mapToResponseDto(project);
  }

  /**
   * Atualiza um projeto.
   * 
   * @param id - ID do projeto
   * @param updateProjectDto - Dados para atualização
   * @param user - Usuário autenticado
   * @returns Projeto atualizado
   * @throws NotFoundException se o projeto não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async update(
    id: string,
    updateProjectDto: UpdateProjectDto,
    user: User
  ): Promise<ProjectResponseDto> {
    const project = await this.projectRepository.findOne({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException('Projeto não encontrado');
    }

    if (project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para atualizar este projeto');
    }

    Object.assign(project, updateProjectDto);
    const updatedProject = await this.projectRepository.save(project);

    return this.mapToResponseDto(updatedProject);
  }

  /**
   * Remove um projeto.
   * 
   * @param id - ID do projeto
   * @param user - Usuário autenticado
   * @throws NotFoundException se o projeto não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async remove(id: string, user: User): Promise<void> {
    const project = await this.projectRepository.findOne({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException('Projeto não encontrado');
    }

    if (project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para remover este projeto');
    }

    await this.projectRepository.remove(project);
  }

  /**
   * Mapeia uma entidade Project para ProjectResponseDto.
   * 
   * @param project - Entidade do projeto
   * @returns DTO de resposta
   */
  private mapToResponseDto(project: Project): ProjectResponseDto {
    return {
      id: project.id,
      name: project.name,
      description: project.description,
      isPublished: project.isPublished,
      publishedUrl: project.publishedUrl,
      userId: project.userId,
      createdAt: project.createdAt,
      updatedAt: project.updatedAt,
    };
  }
}

