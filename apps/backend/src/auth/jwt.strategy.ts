import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, StrategyOptionsWithoutRequest } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';

/**
 * JwtStrategy valida tokens JWT usando Passport
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET') || 'default-secret';
    
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req) => (req?.query as Record<string, string>)?.['token'] ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    } as StrategyOptionsWithoutRequest);
  }

  /**
   * Valida o payload do JWT e retorna o usuário
   */
  async validate(payload: { sub: string }) {
    return this.authService.validateJwt(payload);
  }
}
