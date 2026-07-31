import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { SCOPES_KEY } from './scopes.decorator';
import { isServicePrincipal } from './service-principal';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requiredScopes = this.reflector.getAllAndOverride<string[]>(SCOPES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if ((!requiredRoles || requiredRoles.length === 0) && (!requiredScopes || requiredScopes.length === 0)) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) return false;

    if (isServicePrincipal(user)) {
      if (!requiredScopes?.length) {
        throw new ForbiddenException('Escopo insuficiente para cliente de serviço');
      }
      const hasScope = requiredScopes.some((scope) => user.scopes.includes(scope));
      if (!hasScope) {
        throw new ForbiddenException('Escopo insuficiente para cliente de serviço');
      }
      return true;
    }

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    if (!user.role) return false;
    return requiredRoles.includes(user.role);
  }
}
