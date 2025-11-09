import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UpdateUserDto, UserResponseDto } from './dto/user.dto';

/**
 * Serviço de gerenciamento de usuários.
 * 
 * Responsável por operações CRUD de usuários.
 */
@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>
  ) {}

  /**
   * Busca um usuário pelo ID.
   * 
   * @param id - ID do usuário
   * @returns Usuário encontrado
   * @throws NotFoundException se o usuário não for encontrado
   */
  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: ['id', 'email', 'name', 'avatarUrl', 'createdAt', 'updatedAt'],
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  /**
   * Atualiza informações de um usuário.
   * 
   * @param id - ID do usuário
   * @param updateUserDto - Dados para atualização
   * @returns Usuário atualizado
   * @throws NotFoundException se o usuário não for encontrado
   */
  async update(
    id: string,
    updateUserDto: UpdateUserDto
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    Object.assign(user, updateUserDto);
    const updatedUser = await this.userRepository.save(user);

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      avatarUrl: updatedUser.avatarUrl,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    };
  }

  /**
   * Remove um usuário do sistema (soft delete).
   * 
   * @param id - ID do usuário
   * @throws NotFoundException se o usuário não for encontrado
   */
  async remove(id: string): Promise<void> {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    user.isActive = false;
    await this.userRepository.save(user);
  }
}

