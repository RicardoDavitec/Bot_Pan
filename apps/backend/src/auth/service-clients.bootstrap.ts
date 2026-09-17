import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

const DEFAULT_SAMU_SCOPES = ['events:read', 'stations:read'];
/** I0.P2: acrescentar `events:ack` só na fase I3 (espelho IMPORTADO). Não ligar agora. */

/**
 * Garante clientes M2M definidos via env (secret nunca versionado).
 */
@Injectable()
export class ServiceClientsBootstrap implements OnModuleInit {
  private readonly logger = new Logger(ServiceClientsBootstrap.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    await this.syncClientFromEnv(
      'SERVICE_CLIENT_SAMU_OPERACIONAL_ID',
      'SERVICE_CLIENT_SAMU_OPERACIONAL_SECRET',
      'SERVICE_CLIENT_SAMU_OPERACIONAL_SCOPES',
      DEFAULT_SAMU_SCOPES,
    );
  }

  private async syncClientFromEnv(
    idKey: string,
    secretKey: string,
    scopesKey: string,
    defaultScopes: string[],
  ) {
    const clientId = this.config.get<string>(idKey)?.trim();
    const clientSecret = this.config.get<string>(secretKey)?.trim();
    if (!clientId || !clientSecret) {
      return;
    }

    const scopesRaw = this.config.get<string>(scopesKey)?.trim();
    const scopes = scopesRaw
      ? scopesRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : defaultScopes;

    const secretHash = await bcrypt.hash(clientSecret, 10);
    await this.prisma.serviceClient.upsert({
      where: { clientId },
      create: { clientId, secretHash, scopes, active: true },
      update: { secretHash, scopes, active: true },
    });

    this.logger.log(`Cliente M2M sincronizado: ${clientId} (${scopes.join(', ')})`);
  }
}
