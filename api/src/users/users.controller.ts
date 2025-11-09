import { Controller, Get, Put, Delete, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto, UserResponseDto } from './dto/user.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from './entities/user.entity';

/**
 * Controller de gerenciamento de usuários.
 * 
 * Endpoints para operações CRUD de usuários.
 * Todas as rotas requerem autenticação JWT.
 */
@ApiTags('users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Retorna informações do usuário autenticado.
   * 
   * @param user - Usuário autenticado (injetado pelo guard)
   * @returns Informações do usuário
   */
  @Get('me')
  @ApiOperation({ summary: 'Retorna informações do usuário autenticado' })
  @ApiResponse({
    status: 200,
    description: 'Informações do usuário',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  async getProfile(@CurrentUser() user: User): Promise<UserResponseDto> {
    return this.usersService.findOne(user.id);
  }

  /**
   * Atualiza informações do usuário autenticado.
   * 
   * @param user - Usuário autenticado
   * @param updateUserDto - Dados para atualização
   * @returns Usuário atualizado
   */
  @Put('me')
  @ApiOperation({ summary: 'Atualiza informações do usuário autenticado' })
  @ApiResponse({
    status: 200,
    description: 'Usuário atualizado com sucesso',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Dados inválidos',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  async updateProfile(
    @CurrentUser() user: User,
    updateUserDto: UpdateUserDto
  ): Promise<UserResponseDto> {
    return this.usersService.update(user.id, updateUserDto);
  }

  /**
   * Remove a conta do usuário autenticado.
   * 
   * @param user - Usuário autenticado
   */
  @Delete('me')
  @ApiOperation({ summary: 'Remove a conta do usuário autenticado' })
  @ApiResponse({
    status: 200,
    description: 'Conta removida com sucesso',
  })
  @ApiResponse({
    status: 401,
    description: 'Não autenticado',
  })
  async deleteProfile(@CurrentUser() user: User): Promise<void> {
    return this.usersService.remove(user.id);
  }
}

