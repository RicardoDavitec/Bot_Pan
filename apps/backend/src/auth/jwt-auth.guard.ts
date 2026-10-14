import { ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  PASSWORD_CHANGE_REQUIRED,
  isAllowedWhilePasswordChangePending,
  requiresPasswordChange,
} from './password-policy';

type AuthedRequest = {
  method: string;
  originalUrl?: string;
  url: string;
  user?: {
    typ?: string;
    accountStatus?: string;
    mustChangePassword?: boolean;
    passwordChangedAt?: Date | null;
  };
};

/**
 * JwtAuthGuard protege rotas que exigem JWT válido.
 * Conta de pessoa fora de ACTIVE responde 403 em qualquer rota (S1.P6); token de serviço M2M não tem status.
 * Com troca de senha pendente (operador forçou ou senha vencida), só libera
 * troca de senha, logout e `/auth/me`; o resto responde 403 `PASSWORD_CHANGE_REQUIRED`.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ok = (await super.canActivate(context)) as boolean;
    if (!ok) return false;
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const user = req.user;
    if (user && user.typ !== 'service' && user.accountStatus !== 'ACTIVE') {
      throw new ForbiddenException('Conta indisponivel.');
    }
    if (!user || user.typ === 'service' || !requiresPasswordChange(user)) return true;
    if (isAllowedWhilePasswordChangePending(req.method, req.originalUrl ?? req.url)) return true;
    throw new ForbiddenException({
      statusCode: 403,
      code: PASSWORD_CHANGE_REQUIRED,
      message: 'Troque sua senha para continuar.',
    });
  }
}
