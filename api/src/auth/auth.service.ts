import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { RegisterDto, LoginDto, AuthResponseDto } from './dto/auth.dto';

/**
 * Serviço de autenticação.
 * 
 * Responsável por:
 * - Registro de novos usuários
 * - Login e geração de tokens JWT
 * - Validação de credenciais
 */
@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService
  ) {}

  /**
   * Registra um novo usuário no sistema.
   * 
   * @param registerDto - Dados do novo usuário
   * @returns Token JWT e informações do usuário
   * @throws ConflictException se o email já estiver em uso
   */
  async register(registerDto: RegisterDto): Promise<AuthResponseDto> {
    const existingUser = await this.userRepository.findOne({
      where: { email: registerDto.email },
    });

    // Se o usuário existe mas está inativo, reativa e atualiza dados
    if (existingUser && !existingUser.isActive) {
      const hashedPassword = await bcrypt.hash(registerDto.password, 10);
      existingUser.isActive = true;
      existingUser.name = registerDto.name;
      existingUser.password = hashedPassword;
      
      const savedUser = await this.userRepository.save(existingUser);
      
      const payload = { sub: savedUser.id, email: savedUser.email };
      const accessToken = this.jwtService.sign(payload);

      return {
        accessToken,
        user: {
          id: savedUser.id,
          email: savedUser.email,
          name: savedUser.name,
        },
      };
    }

    // Se o usuário existe e está ativo, lança erro
    if (existingUser && existingUser.isActive) {
      throw new UnauthorizedException('Email já está em uso');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const user = this.userRepository.create({
      email: registerDto.email,
      name: registerDto.name,
      password: hashedPassword,
    });

    const savedUser = await this.userRepository.save(user);

    const payload = { sub: savedUser.id, email: savedUser.email };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: savedUser.id,
        email: savedUser.email,
        name: savedUser.name,
      },
    };
  }

  /**
   * Autentica um usuário e retorna um token JWT.
   * 
   * @param loginDto - Credenciais de login
   * @returns Token JWT e informações do usuário
   * @throws UnauthorizedException se as credenciais forem inválidas
   */
  async login(loginDto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.userRepository.findOne({
      where: { email: loginDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Usuário inativo');
    }

    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }

  /**
   * Valida um usuário pelo ID (usado pelo JWT Strategy).
   * 
   * @param userId - ID do usuário
   * @returns Usuário encontrado ou null
   */
  async validateUser(userId: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id: userId, isActive: true },
    });
  }
}

