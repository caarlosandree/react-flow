import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Flow } from './entities/flow.entity';
import { CreateFlowDto, UpdateFlowDto, FlowResponseDto } from './dto/flow.dto';
import { Project } from '../projects/entities/project.entity';
import { User } from '../users/entities/user.entity';

/**
 * Serviço de gerenciamento de fluxos.
 * 
 * Responsável por operações CRUD de definições de fluxo (JSON do React Flow).
 */
@Injectable()
export class FlowsService {
  constructor(
    @InjectRepository(Flow)
    private readonly flowRepository: Repository<Flow>,
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>
  ) {}

  /**
   * Cria um novo fluxo para um projeto.
   * 
   * @param projectId - ID do projeto
   * @param createFlowDto - Dados do novo fluxo
   * @param user - Usuário autenticado
   * @returns Fluxo criado
   * @throws NotFoundException se o projeto não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async create(
    projectId: string,
    createFlowDto: CreateFlowDto,
    user: User
  ): Promise<FlowResponseDto> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Projeto não encontrado');
    }

    if (project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para criar fluxos neste projeto');
    }

    const flow = this.flowRepository.create({
      ...createFlowDto,
      isActive: createFlowDto.definition ? true : false,
      project,
    });

    // Se este fluxo for ativo, desativa outros fluxos ativos do projeto
    if (flow.isActive) {
      await this.flowRepository.update(
        { projectId, isActive: true },
        { isActive: false }
      );
      flow.isActive = true;
    }

    const savedFlow = await this.flowRepository.save(flow);

    return this.mapToResponseDto(savedFlow);
  }

  /**
   * Lista todos os fluxos de um projeto.
   * 
   * @param projectId - ID do projeto
   * @param user - Usuário autenticado
   * @returns Lista de fluxos do projeto
   * @throws NotFoundException se o projeto não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async findAll(projectId: string, user: User): Promise<FlowResponseDto[]> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Projeto não encontrado');
    }

    if (project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para acessar fluxos deste projeto');
    }

    const flows = await this.flowRepository.find({
      where: { projectId },
      order: { createdAt: 'DESC' },
    });

    return flows.map((flow) => this.mapToResponseDto(flow));
  }

  /**
   * Busca um fluxo pelo ID.
   * 
   * @param id - ID do fluxo
   * @param user - Usuário autenticado
   * @returns Fluxo encontrado
   * @throws NotFoundException se o fluxo não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async findOne(id: string, user: User): Promise<FlowResponseDto> {
    const flow = await this.flowRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!flow) {
      throw new NotFoundException('Fluxo não encontrado');
    }

    if (flow.project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para acessar este fluxo');
    }

    return this.mapToResponseDto(flow);
  }

  /**
   * Busca o fluxo ativo de um projeto.
   * 
   * @param projectId - ID do projeto
   * @param user - Usuário autenticado
   * @returns Fluxo ativo encontrado
   * @throws NotFoundException se o projeto ou fluxo ativo não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async findActive(projectId: string, user: User): Promise<FlowResponseDto> {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Projeto não encontrado');
    }

    if (project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para acessar fluxos deste projeto');
    }

    const flow = await this.flowRepository.findOne({
      where: { projectId, isActive: true },
    });

    if (!flow) {
      throw new NotFoundException('Nenhum fluxo ativo encontrado para este projeto');
    }

    return this.mapToResponseDto(flow);
  }

  /**
   * Atualiza um fluxo.
   * 
   * @param id - ID do fluxo
   * @param updateFlowDto - Dados para atualização
   * @param user - Usuário autenticado
   * @returns Fluxo atualizado
   * @throws NotFoundException se o fluxo não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async update(
    id: string,
    updateFlowDto: UpdateFlowDto,
    user: User
  ): Promise<FlowResponseDto> {
    const flow = await this.flowRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!flow) {
      throw new NotFoundException('Fluxo não encontrado');
    }

    if (flow.project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para atualizar este fluxo');
    }

    // Se estiver ativando este fluxo, desativa os outros
    if (updateFlowDto.isActive === true) {
      await this.flowRepository.update(
        { projectId: flow.projectId, isActive: true, id: flow.id },
        { isActive: false }
      );
    }

    Object.assign(flow, updateFlowDto);
    const updatedFlow = await this.flowRepository.save(flow);

    return this.mapToResponseDto(updatedFlow);
  }

  /**
   * Remove um fluxo.
   * 
   * @param id - ID do fluxo
   * @param user - Usuário autenticado
   * @throws NotFoundException se o fluxo não for encontrado
   * @throws ForbiddenException se o projeto não pertencer ao usuário
   */
  async remove(id: string, user: User): Promise<void> {
    const flow = await this.flowRepository.findOne({
      where: { id },
      relations: ['project'],
    });

    if (!flow) {
      throw new NotFoundException('Fluxo não encontrado');
    }

    if (flow.project.userId !== user.id) {
      throw new ForbiddenException('Você não tem permissão para remover este fluxo');
    }

    await this.flowRepository.remove(flow);
  }

  /**
   * Mapeia uma entidade Flow para FlowResponseDto.
   * 
   * @param flow - Entidade do fluxo
   * @returns DTO de resposta
   */
  private mapToResponseDto(flow: Flow): FlowResponseDto {
    return {
      id: flow.id,
      definition: flow.definition,
      isActive: flow.isActive,
      version: flow.version,
      projectId: flow.projectId,
      createdAt: flow.createdAt,
      updatedAt: flow.updatedAt,
    };
  }
}

