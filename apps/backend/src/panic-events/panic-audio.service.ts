import { Injectable, NotFoundException } from '@nestjs/common';
import { createReadStream, existsSync, type ReadStream } from 'fs';
import { basename, extname, join } from 'path';
import { AuditService } from '../audit/audit.service';
import { isCuidador, isStaff } from '../auth/profile';
import { PrismaService } from '../prisma/prisma.service';
import { panicAudioDir } from './panic-audio.paths';

export type AudioViewer = { id: string; typ?: string; scopes?: string[] };
type ListenAs = 'TITULAR' | 'STAFF' | 'CONTACT' | 'CAREGIVER' | 'SAMU_M2M';

const CONTENT_TYPES: Record<string, string> = {
  '.m4a': 'audio/mp4',
  '.mp4': 'audio/mp4',
  '.aac': 'audio/aac',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
  '.webm': 'audio/webm',
};

const NOT_FOUND = 'Audio nao encontrado';

/**
 * S1.P2 (SUG-002): áudio do acionamento só para quem tem vínculo com o evento.
 * Sem vínculo a resposta é 404 (não revela que o áudio existe). Cada escuta é auditada.
 */
@Injectable()
export class PanicAudioService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
  ) {}

  private async canListen(viewer: AudioViewer, eventId: string) {
    const ev = await this.prisma.panicEvent.findUnique({
      where: { id: eventId },
      select: { id: true, userId: true, eventType: true, audioFilename: true },
    });
    if (!ev?.audioFilename) throw new NotFoundException(NOT_FOUND);

    if (viewer.typ === 'service') {
      if (viewer.scopes?.includes('events:read')) return { ev, as: 'SAMU_M2M' as ListenAs };
      throw new NotFoundException(NOT_FOUND);
    }

    if (ev.userId === viewer.id) return { ev, as: 'TITULAR' as ListenAs };

    const user = await this.prisma.user.findUnique({
      where: { id: viewer.id },
      select: { role: true, accountStatus: true },
    });
    if (user?.accountStatus !== 'ACTIVE') throw new NotFoundException(NOT_FOUND);
    if (isStaff(user)) return { ev, as: 'STAFF' as ListenAs };

    const link = await this.prisma.emergencyContact.findFirst({
      where: { userId: ev.userId, contactUserId: viewer.id, status: 'ATIVO' },
      select: { id: true },
    });
    if (link) return { ev, as: 'CONTACT' as ListenAs };

    if (ev.eventType === 'HEALTH' && isCuidador(user)) {
      const care = await this.prisma.caregiverHealthUser.findFirst({
        where: { healthUserId: ev.userId, caregiverProfile: { userId: viewer.id } },
        select: { id: true },
      });
      if (care) return { ev, as: 'CAREGIVER' as ListenAs };
    }

    throw new NotFoundException(NOT_FOUND);
  }

  async open(viewer: AudioViewer, eventId: string): Promise<{ stream: ReadStream; contentType: string }> {
    const { ev, as } = await this.canListen(viewer, eventId);

    // basename impede path traversal mesmo se o nome gravado vier adulterado.
    const filename = basename(ev.audioFilename!);
    const path = join(panicAudioDir(), filename);
    if (!existsSync(path)) throw new NotFoundException(NOT_FOUND);

    // AuditLog.userId é FK de User: escuta M2M fica no titular, com o client nos metadados.
    const isM2M = as === 'SAMU_M2M';
    await this.audit.create(isM2M ? ev.userId : viewer.id, {
      action: 'panic_audio_listened',
      entityType: 'PanicEvent',
      entityId: eventId,
      metadata: { as, filename, ...(isM2M ? { clientId: viewer.id } : {}) },
    });

    return {
      stream: createReadStream(path),
      contentType: CONTENT_TYPES[extname(filename).toLowerCase()] ?? 'application/octet-stream',
    };
  }
}
