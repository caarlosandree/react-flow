import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

/**
 * Interface para o payload do JWT.
 */
interface JwtPayload {
  sub: string;
  email: string;
}

/**
 * Estratégia JWT para autenticação via Passport.
 * 
 * Extrai e valida tokens JWT das requisições HTTP.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly authService: AuthService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>(
        'JWT_SECRET',
        'ccdad26500893fdb8e818c9d58aba87b51e6dc0a8459451360853352a12a9f286bc201d858e808b126b8dc7ffe4b0928d988e038fa8919fa0f42e072e4a9642a'
      ),
    });
  }

  /**
   * Valida o payload do JWT e retorna o usuário.
   * 
   * @param payload - Payload do token JWT
   * @returns Usuário autenticado
   * @throws UnauthorizedException se o usuário não for encontrado ou estiver inativo
   */
  async validate(payload: JwtPayload) {
    const user = await this.authService.validateUser(payload.sub);

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado ou inativo');
    }

    return user;
  }
}

