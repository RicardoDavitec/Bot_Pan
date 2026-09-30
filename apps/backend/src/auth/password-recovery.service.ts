import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { isValidBrazilPhone } from '../common/phone.util';
import { UserMessageService } from '../notifications/user-message.service';
import { PrismaService } from '../prisma/prisma.service';
import { normalizeCpf, normalizeEmail } from './auth-credentials.util';

export const RECOVERY_CODE_TTL_MS = 10 * 60 * 1000;
export const RECOVERY_RESEND_MS = 60 * 1000;
export const RECOVERY_MAX_ATTEMPTS = 5;

const NEUTRAL_START =
  'Se os dados estiverem corretos, enviamos um código por SMS para o celular do cadastro. Sem celular válido, procure o operador.';
const INVALID_CODE = 'Código inválido ou expirado. Peça um novo código.';

/**
 * Esqueci-a-senha e reativação de conta inativa: código de 6 dígitos por SMS no celular
 * do cadastro. Envio só por pedido explícito (1 a cada 60 s); resposta de início sempre neutra.
 */
@Injectable()
export class PasswordRecoveryService {
  private readonly logger = new Logger(PasswordRecoveryService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly messages: UserMessageService,
    private readonly config: ConfigService,
  ) {}

  async start(identifier: string) {
    const user = await this.findByIdentifier(identifier);
    if (!user || user.accountStatus === 'REJECTED' || !user.phone || !isValidBrazilPhone(user.phone)) {
      return { message: NEUTRAL_START };
    }
    const purpose = user.accountStatus === 'INACTIVE' ? 'ACCOUNT_REACTIVATION' : 'PASSWORD_RESET';

    const recent = await this.prisma.verificationCode.findFirst({
      where: { userId: user.id, purpose, createdAt: { gte: new Date(Date.now() - RECOVERY_RESEND_MS) } },
      select: { id: true },
    });
    if (recent) return { message: NEUTRAL_START };

    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    const now = new Date();
    const [, created] = await this.prisma.$transaction([
      this.prisma.verificationCode.updateMany({
        where: { userId: user.id, consumedAt: null },
        data: { consumedAt: now },
      }),
      this.prisma.verificationCode.create({
        data: {
          userId: user.id,
          purpose,
          codeHash: this.hash(user.id, code),
          expiresAt: new Date(now.getTime() + RECOVERY_CODE_TTL_MS),
        },
        select: { id: true },
      }),
    ]);
    const verb = purpose === 'ACCOUNT_REACTIVATION' ? 'reativar sua conta' : 'redefinir sua senha';
    await this.messages.sendSms(
      user.phone,
      `VitaGuard: código ${code} para ${verb}. Vale 10 minutos. Não compartilhe.`,
      { refId: created.id, eventType: 'PASSWORD_CODE' },
    );
    return { message: NEUTRAL_START };
  }

  async complete(identifier: string, code: string, newPassword: string) {
    const user = await this.findByIdentifier(identifier);
    if (!user || user.accountStatus === 'REJECTED') throw new BadRequestException(INVALID_CODE);

    const pending = await this.prisma.verificationCode.findFirst({
      where: { userId: user.id, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
      select: { id: true, purpose: true, codeHash: true, attempts: true },
    });
    if (!pending) throw new BadRequestException(INVALID_CODE);
    if (pending.attempts >= RECOVERY_MAX_ATTEMPTS) {
      throw new BadRequestException('Muitas tentativas. Peça um novo código.');
    }

    if (!this.matches(pending.codeHash, this.hash(user.id, code))) {
      await this.prisma.verificationCode.update({
        where: { id: pending.id },
        data: { attempts: { increment: 1 } },
      });
      const left = RECOVERY_MAX_ATTEMPTS - pending.attempts - 1;
      throw new BadRequestException(
        left > 0 ? `Código incorreto. Restam ${left} tentativa${left > 1 ? 's' : ''}.` : 'Muitas tentativas. Peça um novo código.',
      );
    }

    const reactivate = user.accountStatus === 'INACTIVE';
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          passwordChangedAt: new Date(),
          mustChangePassword: false,
          ...(reactivate ? { accountStatus: 'ACTIVE' as const } : {}),
        },
      }),
      this.prisma.verificationCode.update({ where: { id: pending.id }, data: { consumedAt: new Date() } }),
      this.prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
      this.prisma.auditLog.create({
        data: {
          userId: user.id,
          action: reactivate ? 'ACCOUNT_REACTIVATED_BY_CODE' : 'PASSWORD_RESET_BY_CODE',
          entityType: 'USER',
          entityId: user.id,
        },
      }),
    ]);
    this.logger.log(`${reactivate ? 'Reativação' : 'Redefinição de senha'} por código para ${user.id}`);
    return {
      message: reactivate ? 'Conta reativada. Entre com a nova senha.' : 'Senha redefinida. Entre com a nova senha.',
    };
  }

  private async findByIdentifier(raw: string) {
    const identifier = raw.trim();
    const select = { id: true, phone: true, accountStatus: true } as const;
    if (identifier.includes('@')) {
      return this.prisma.user.findFirst({
        where: { email: { equals: normalizeEmail(identifier), mode: 'insensitive' } },
        select,
      });
    }
    const cpf = normalizeCpf(identifier);
    if (cpf.length !== 11) throw new BadRequestException('Informe um e-mail ou CPF válido');
    return this.prisma.user.findUnique({ where: { cpf }, select });
  }

  private hash(userId: string, code: string): string {
    const secret = this.config.get<string>('JWT_SECRET') ?? 'dev-secret';
    return createHmac('sha256', secret).update(`${userId}:${code}`).digest('hex');
  }

  private matches(stored: string, candidate: string): boolean {
    const a = Buffer.from(stored, 'hex');
    const b = Buffer.from(candidate, 'hex');
    return a.length === b.length && timingSafeEqual(a, b);
  }
}
