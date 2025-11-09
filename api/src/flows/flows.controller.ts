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
import { FlowsService } from './flows.service';
import { CreateFlowDto, UpdateFlowDto, FlowResponseDto } from './dto/flow.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

/**
 * Controller de gerenciamento de fluxos.
 * 
 * Endpoints para operações CRUD de definições de fluxo (JSON do React Flow).
 * Todas as rotas requerem autenticação JWT.
 */
@ApiTags('flows')
@ApiBearerAuth('JWT-auth')
@Controller('projects/:projectId/flows')
export class FlowsController {
  constructor(private readonly flowsService: FlowsService) {}

  /**
   * Cria um novo fluxo para um projeto.
   * 
   * @param projectId - ID do projeto
   * @param createFlowDto - Dados do novo fluxo
   * @param user - Usuário autenticado
   * @returns Fluxo criado
   */
  @Post()
  @ApiOperation({ summary: 'Cria um novo fluxo para um projeto' })
  @ApiParam({
    name: 'projectId',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiResponse({
    status: 201,
    description: 'Fluxo criado com sucesso',
    type: FlowResponseDto,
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
    description: 'Sem permissão para criar fluxos neste projeto',
  })
  @ApiResponse({
    status: 404,
    description: 'Projeto não encontrado',
  })
  async create(
    @Param('projectId') projectId: string,
    @Body() createFlowDto: CreateFlowDto,
    @CurrentUser() user: User
  ): Promise<FlowResponseDto> {
    return this.flowsService.create(projectId, createFlowDto, user);
  }

  /**
   * Lista todos os fluxos de um projeto.
   * 
   * @param projectId - ID do projeto
   * @param user - Usuário autenticado
   * @returns Lista de fluxos
   */
  @Get()
  @ApiOperation({ summary: 'Lista todos os fluxos de um projeto' })
  @ApiParam({
    name: 'projectId',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de fluxos',
    type: [FlowResponseDto],
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Sem permissão para acessar fluxos deste projeto',
  })
  @ApiResponse({
    status: 404,
    description: 'Projeto não encontrado',
  })
  async findAll(
    @Param('projectId') projectId: string,
    @CurrentUser() user: User
  ): Promise<FlowResponseDto[]> {
    return this.flowsService.findAll(projectId, user);
  }

  /**
   * Busca o fluxo ativo de um projeto.
   * 
   * @param projectId - ID do projeto
   * @param user - Usuário autenticado
   * @returns Fluxo ativo encontrado
   */
  @Get('active')
  @ApiOperation({ summary: 'Busca o fluxo ativo de um projeto' })
  @ApiParam({
    name: 'projectId',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Fluxo ativo encontrado',
    type: FlowResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Sem permissão para acessar fluxos deste projeto',
  })
  @ApiResponse({
    status: 404,
    description: 'Projeto ou fluxo ativo não encontrado',
  })
  async findActive(
    @Param('projectId') projectId: string,
    @CurrentUser() user: User
  ): Promise<FlowResponseDto> {
    return this.flowsService.findActive(projectId, user);
  }

  /**
   * Busca um fluxo pelo ID.
   * 
   * @param projectId - ID do projeto
   * @param id - ID do fluxo
   * @param user - Usuário autenticado
   * @returns Fluxo encontrado
   */
  @Get(':id')
  @ApiOperation({ summary: 'Busca um fluxo pelo ID' })
  @ApiParam({
    name: 'projectId',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiParam({
    name: 'id',
    description: 'ID único do fluxo',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Fluxo encontrado',
    type: FlowResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Sem permissão para acessar este fluxo',
  })
  @ApiResponse({
    status: 404,
    description: 'Fluxo não encontrado',
  })
  async findOne(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @CurrentUser() user: User
  ): Promise<FlowResponseDto> {
    return this.flowsService.findOne(id, user);
  }

  /**
   * Atualiza um fluxo.
   * 
   * @param projectId - ID do projeto
   * @param id - ID do fluxo
   * @param updateFlowDto - Dados para atualização
   * @param user - Usuário autenticado
   * @returns Fluxo atualizado
   */
  @Put(':id')
  @ApiOperation({ summary: 'Atualiza um fluxo' })
  @ApiParam({
    name: 'projectId',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiParam({
    name: 'id',
    description: 'ID único do fluxo',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Fluxo atualizado com sucesso',
    type: FlowResponseDto,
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
    description: 'Sem permissão para atualizar este fluxo',
  })
  @ApiResponse({
    status: 404,
    description: 'Fluxo não encontrado',
  })
  async update(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @Body() updateFlowDto: UpdateFlowDto,
    @CurrentUser() user: User
  ): Promise<FlowResponseDto> {
    return this.flowsService.update(id, updateFlowDto, user);
  }

  /**
   * Remove um fluxo.
   * 
   * @param projectId - ID do projeto
   * @param id - ID do fluxo
   * @param user - Usuário autenticado
   */
  @Delete(':id')
  @ApiOperation({ summary: 'Remove um fluxo' })
  @ApiParam({
    name: 'projectId',
    description: 'ID único do projeto',
    type: String,
  })
  @ApiParam({
    name: 'id',
    description: 'ID único do fluxo',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Fluxo removido com sucesso',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  @ApiResponse({
    status: 403,
    description: 'Sem permissão para remover este fluxo',
  })
  @ApiResponse({
    status: 404,
    description: 'Fluxo não encontrado',
  })
  async remove(
    @Param('projectId') projectId: string,
    @Param('id') id: string,
    @CurrentUser() user: User
  ): Promise<void> {
    return this.flowsService.remove(id, user);
  }
}

