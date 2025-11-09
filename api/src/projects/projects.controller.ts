import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import {
  CreateProjectDto,
  UpdateProjectDto,
  ProjectResponseDto,
} from './dto/project.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

/**
 * Controller de gerenciamento de projetos.
 * 
 * Endpoints para operações CRUD de projetos/bots.
 * Todas as rotas requerem autenticação JWT.
 */
@ApiTags('projects')
@ApiBearerAuth('JWT-auth')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  /**
   * Cria um novo projeto.
   * 
   * @param createProjectDto - Dados do novo projeto
   * @param user - Usuário autenticado
   * @returns Projeto criado
   */
  @Post()
  @ApiOperation({ summary: 'Cria um novo projeto' })
  @ApiResponse({
    status: 201,
    description: 'Projeto criado com sucesso',
    type: ProjectResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  async create(
    @Body() createProjectDto: CreateProjectDto,
    @CurrentUser() user: User
  ): Promise<ProjectResponseDto> {
    return this.projectsService.create(createProjectDto, user);
  }

  /**
   * Lista todos os projetos do usuário autenticado.
   * 
   * @param user - Usuário autenticado
   * @returns Lista de projetos
   */
  @Get()
  @ApiOperation({ summary: 'Lista todos os projetos do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Lista de projetos',
    type: [ProjectResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  async findAll(@CurrentUser() user: User): Promise<ProjectResponseDto[]> {
    return this.projectsService.findAll(user);
  }

  /**
   * Busca um projeto pelo ID.
   * 
   * @param id - ID do projeto
   * @param user - Usuário autenticado
   * @returns Projeto encontrado
   */
  @Get(':id')
  @ApiOperation({ summary: 'Busca um projeto pelo ID' })
  @ApiParam({
    name: 'id',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Projeto encontrado',
    type: ProjectResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Sem permissão para acessar este projeto',
  })
  @ApiResponse({
    status: 404,
    description: 'Projeto não encontrado',
  })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: User
  ): Promise<ProjectResponseDto> {
    return this.projectsService.findOne(id, user);
  }

  /**
   * Atualiza um projeto.
   * 
   * @param id - ID do projeto
   * @param updateProjectDto - Dados para atualização
   * @param user - Usuário autenticado
   * @returns Projeto atualizado
   */
  @Put(':id')
  @ApiOperation({ summary: 'Atualiza um projeto' })
  @ApiParam({
    name: 'id',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Projeto atualizado com sucesso',
    type: ProjectResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Sem permissão para atualizar este projeto',
  })
  @ApiResponse({
    status: 404,
    description: 'Projeto não encontrado',
  })
  async update(
    @Param('id') id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @CurrentUser() user: User
  ): Promise<ProjectResponseDto> {
    return this.projectsService.update(id, updateProjectDto, user);
  }

  /**
   * Remove um projeto.
   * 
   * @param id - ID do projeto
   * @param user - Usuário autenticado
   */
  @Delete(':id')
  @ApiOperation({ summary: 'Remove um projeto' })
  @ApiParam({
    name: 'id',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Projeto removido com sucesso',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Sem permissão para remover este projeto',
  })
  @ApiResponse({
    status: 404,
    description: 'Projeto não encontrado',
  })
  async remove(
    @Param('id') id: string,
    @CurrentUser() user: User
  ): Promise<void> {
    return this.projectsService.remove(id, user);
  }
}

