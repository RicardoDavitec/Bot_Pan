import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHash } from 'crypto';
import { createReadStream, existsSync, mkdirSync, renameSync, unlinkSync } from 'fs';
import { join } from 'path';
import type { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import type { UserRole } from '../auth/auth.constants';
import { canBeContact, type ProfileUser } from '../auth/profile';
import { RELEASE_MAX_FILE_SIZE, RELEASES_DIR, RELEASE_UPLOAD_TMP_DIR } from './app-releases.constants';

const MAX_FILE_SIZE = RELEASE_MAX_FILE_SIZE;

export type ArtifactKind = 'DISTRIBUTABLE' | 'STORE_ARCHIVE';
export type ReleaseFormat = 'APK' | 'AAB' | 'IPA';
export type ReleasePlatform = 'ANDROID' | 'IOS';
export type StoreTarget = 'GOOGLE_PLAY' | 'APP_STORE';
export type TargetAudience = 'ALL' | 'USER' | 'CONTACT';
export type StoreUploadStatus = 'PENDING' | 'UPLOADED' | 'PUBLISHED';

type Audience = { audienceRoles: UserRole[]; audienceContacts: boolean };

/** Tradução do `targetAudience` legado do painel (PF5 troca por perfis explícitos). */
function audienceFromTarget(target?: TargetAudience): Audience | undefined {
  if (target === 'ALL') return { audienceRoles: [], audienceContacts: false };
  if (target === 'USER') return { audienceRoles: ['TITULAR'], audienceContacts: false };
  if (target === 'CONTACT') return { audienceRoles: ['CONTATO'], audienceContacts: true };
  return undefined;
}

function targetFromAudience(a: Audience): TargetAudience {
  if (a.audienceRoles.length === 0 && !a.audienceContacts) return 'ALL';
  if (a.audienceContacts) return 'CONTACT';
  return 'USER';
}

function withTargetAudience<T extends Audience>(row: T): T & { targetAudience: TargetAudience } {
  return { ...row, targetAudience: targetFromAudience(row) };
}

const FORMAT_EXT: Record<ReleaseFormat, string> = {
  APK: '.apk',
  AAB: '.aab',
  IPA: '.ipa',
};

@Injectable()
export class AppReleasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {
    mkdirSync(RELEASES_DIR, { recursive: true });
    mkdirSync(RELEASE_UPLOAD_TMP_DIR, { recursive: true });
  }

  ensureReleasesDir() {
    mkdirSync(RELEASES_DIR, { recursive: true });
    return RELEASES_DIR;
  }

  get maxFileSize() {
    return MAX_FILE_SIZE;
  }

  private releaseSelect = {
    id: true,
    platform: true,
    variant: true,
    artifactKind: true,
    format: true,
    storeTarget: true,
    version: true,
    buildNumber: true,
    fileName: true,
    fileSize: true,
    sha256: true,
    releaseNotes: true,
    storeUploadStatus: true,
    audienceRoles: true,
    audienceContacts: true,
    published: true,
    publishedAt: true,
    source: true,
    createdAt: true,
    uploadedBy: {
      select: { id: true, name: true, email: true },
    },
  } as const;

  validateArtifactRules(input: {
    artifactKind: ArtifactKind;
    platform: ReleasePlatform;
    format: ReleaseFormat;
    storeTarget?: StoreTarget | null;
  }) {
    if (input.artifactKind === 'DISTRIBUTABLE') {
      if (input.platform !== 'ANDROID' || input.format !== 'APK') {
        throw new BadRequestException('Artefato distribuivel deve ser ANDROID + APK');
      }
      return;
    }

    if (input.format === 'AAB') {
      if (input.platform !== 'ANDROID' || input.storeTarget !== 'GOOGLE_PLAY') {
        throw new BadRequestException('AAB exige platform ANDROID e storeTarget GOOGLE_PLAY');
      }
      return;
    }

    if (input.format === 'IPA') {
      if (input.platform !== 'IOS' || input.storeTarget !== 'APP_STORE') {
        throw new BadRequestException('IPA exige platform IOS e storeTarget APP_STORE');
      }
      return;
    }

    throw new BadRequestException('Formato invalido para arquivo de loja');
  }

  inferFromFile(
    fileName: string,
    artifactKind: ArtifactKind,
  ): { platform: ReleasePlatform; format: ReleaseFormat; storeTarget?: StoreTarget } {
    const lower = fileName.toLowerCase();
    if (artifactKind === 'DISTRIBUTABLE') {
      if (!lower.endsWith('.apk')) {
        throw new BadRequestException('Artefato distribuivel deve ser .apk');
      }
      return { platform: 'ANDROID', format: 'APK' };
    }

    if (lower.endsWith('.aab')) {
      return { platform: 'ANDROID', format: 'AAB', storeTarget: 'GOOGLE_PLAY' };
    }

    if (lower.endsWith('.ipa')) {
      return { platform: 'IOS', format: 'IPA', storeTarget: 'APP_STORE' };
    }

    throw new BadRequestException('Extensao invalida. Use .apk, .aab ou .ipa');
  }

  async assertNoDuplicate(
    variant: string,
    format: ReleaseFormat,
    buildNumber: number,
    artifactKind: ArtifactKind,
    excludeId?: string,
  ) {
    const existing = await this.prisma.appRelease.findFirst({
      where: {
        variant,
        format,
        buildNumber,
        artifactKind,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
    });

    if (existing) {
      throw new BadRequestException(
        'Ja existe release com mesma variante, formato e buildNumber',
      );
    }
  }

  private matchesAudience(row: Audience, viewer?: ProfileUser | null): boolean {
    if (row.audienceRoles.length === 0 && !row.audienceContacts) return true;
    if (!viewer) return false;
    if (row.audienceRoles.includes(viewer.role as UserRole)) return true;
    return row.audienceContacts && canBeContact(viewer);
  }

  async getLatestPublished(params: {
    platform: ReleasePlatform;
    variant: string;
  }) {
    const row = await this.prisma.appRelease.findFirst({
      where: {
        artifactKind: 'DISTRIBUTABLE',
        format: 'APK',
        published: true,
        platform: params.platform,
        variant: params.variant,
      },
      orderBy: [{ buildNumber: 'desc' }, { createdAt: 'desc' }],
      select: {
        id: true,
        platform: true,
        variant: true,
        version: true,
        buildNumber: true,
        releaseNotes: true,
        publishedAt: true,
      },
    });

    if (!row) {
      throw new NotFoundException(
        `Nenhuma release publicada para ${params.platform}/${params.variant}`,
      );
    }

    return row;
  }

  async listPortalReleases(viewer?: ProfileUser | null) {
    const rows = await this.prisma.appRelease.findMany({
      where: {
        artifactKind: 'DISTRIBUTABLE',
        format: 'APK',
        published: true,
        variant: { not: 'paralelo' },
      },
      orderBy: [{ buildNumber: 'desc' }, { createdAt: 'desc' }],
      select: this.releaseSelect,
    });

    return rows.filter((row) => this.matchesAudience(row, viewer)).map(withTargetAudience);
  }

  async listAdminReleases() {
    const rows = await this.prisma.appRelease.findMany({
      orderBy: [{ createdAt: 'desc' }],
      select: this.releaseSelect,
    });
    return rows.map(withTargetAudience);
  }

  async listStoreArchives() {
    const rows = await this.prisma.appRelease.findMany({
      where: { artifactKind: 'STORE_ARCHIVE' },
      orderBy: [{ createdAt: 'desc' }],
      select: this.releaseSelect,
    });
    return rows.map(withTargetAudience);
  }

  async findById(id: string) {
    const row = await this.prisma.appRelease.findUnique({
      where: { id },
      select: { ...this.releaseSelect, storageKey: true },
    });

    if (!row) {
      throw new NotFoundException('Release nao encontrada');
    }

    return row;
  }

  async createFromUpload(params: {
    file: Express.Multer.File;
    variant: string;
    version: string;
    buildNumber: number;
    artifactKind: ArtifactKind;
    platform?: ReleasePlatform;
    format?: ReleaseFormat;
    storeTarget?: StoreTarget;
    releaseNotes?: string;
    targetAudience?: TargetAudience;
    published?: boolean;
    storeUploadStatus?: StoreUploadStatus;
    source: 'MANUAL' | 'CI';
    uploadedById?: string;
  }) {
    const inferred = params.platform && params.format
      ? {
          platform: params.platform,
          format: params.format,
          storeTarget: params.storeTarget,
        }
      : this.inferFromFile(params.file.originalname, params.artifactKind);

    this.validateArtifactRules({
      artifactKind: params.artifactKind,
      platform: inferred.platform,
      format: inferred.format,
      storeTarget: inferred.storeTarget,
    });

    await this.assertNoDuplicate(
      params.variant,
      inferred.format,
      params.buildNumber,
      params.artifactKind,
    );

    const sourcePath = params.file.path;
    if (!sourcePath || !existsSync(sourcePath)) {
      throw new BadRequestException('Arquivo de upload invalido');
    }

    const sha256 = await this.sha256File(sourcePath);
    const ext = FORMAT_EXT[inferred.format];
    const storageKey = `${params.variant}/${inferred.format.toLowerCase()}/${Date.now()}_${params.buildNumber}${ext}`;
    const destPath = join(RELEASES_DIR, storageKey);

    mkdirSync(join(RELEASES_DIR, params.variant, inferred.format.toLowerCase()), {
      recursive: true,
    });

    renameSync(sourcePath, destPath);

    const published =
      params.artifactKind === 'DISTRIBUTABLE' ? Boolean(params.published) : false;

    const release = await this.prisma.appRelease.create({
      data: {
        platform: inferred.platform,
        variant: params.variant,
        artifactKind: params.artifactKind,
        format: inferred.format,
        storeTarget: inferred.storeTarget ?? null,
        version: params.version,
        buildNumber: params.buildNumber,
        fileName: params.file.originalname,
        storageKey,
        fileSize: params.file.size,
        sha256,
        releaseNotes: params.releaseNotes ?? null,
        storeUploadStatus:
          params.artifactKind === 'STORE_ARCHIVE'
            ? params.storeUploadStatus ?? 'PENDING'
            : null,
        ...(audienceFromTarget(params.targetAudience ?? 'ALL') as Audience),
        published,
        publishedAt: published ? new Date() : null,
        uploadedById: params.uploadedById ?? null,
        source: params.source,
      },
      select: this.releaseSelect,
    });

    if (params.uploadedById) {
      await this.auditService.create(params.uploadedById, {
        action: 'APP_RELEASE_UPLOAD',
        entityType: 'APP_RELEASE',
        entityId: release.id,
        metadata: {
          variant: params.variant,
          format: inferred.format,
          artifactKind: params.artifactKind,
          version: params.version,
          buildNumber: params.buildNumber,
          source: params.source,
        },
      });
    }

    return withTargetAudience(release);
  }

  async createFromDiskFile(params: {
    filePath: string;
    originalName: string;
    variant: string;
    version: string;
    buildNumber: number;
    artifactKind: ArtifactKind;
    platform?: ReleasePlatform;
    format?: ReleaseFormat;
    storeTarget?: StoreTarget;
    releaseNotes?: string;
    targetAudience?: TargetAudience;
    published?: boolean;
    storeUploadStatus?: StoreUploadStatus;
    source: 'MANUAL' | 'CI';
    uploadedById?: string;
  }) {
    const { statSync } = await import('fs');
    const size = statSync(params.filePath).size;

    return this.createFromUpload({
      file: {
        path: params.filePath,
        originalname: params.originalName,
        size,
      } as Express.Multer.File,
      variant: params.variant,
      version: params.version,
      buildNumber: params.buildNumber,
      artifactKind: params.artifactKind,
      platform: params.platform,
      format: params.format,
      storeTarget: params.storeTarget,
      releaseNotes: params.releaseNotes,
      targetAudience: params.targetAudience,
      published: params.published,
      storeUploadStatus: params.storeUploadStatus,
      source: params.source,
      uploadedById: params.uploadedById,
    });
  }

  async updateRelease(
    id: string,
    actorId: string,
    dto: {
      releaseNotes?: string;
      targetAudience?: TargetAudience;
      published?: boolean;
      storeUploadStatus?: StoreUploadStatus;
    },
  ) {
    const current = await this.findById(id);

    if (current.artifactKind === 'STORE_ARCHIVE' && dto.published !== undefined) {
      throw new BadRequestException('Arquivo de loja nao pode ser publicado no portal');
    }

    const published =
      dto.published !== undefined ? dto.published : current.published;

    const updated = await this.prisma.appRelease.update({
      where: { id },
      data: {
        releaseNotes: dto.releaseNotes ?? undefined,
        ...(audienceFromTarget(dto.targetAudience) ?? {}),
        published: current.artifactKind === 'DISTRIBUTABLE' ? published : false,
        publishedAt:
          current.artifactKind === 'DISTRIBUTABLE' && published
            ? (current.publishedAt ?? new Date())
            : null,
        storeUploadStatus: dto.storeUploadStatus ?? undefined,
      },
      select: this.releaseSelect,
    });

    await this.auditService.create(actorId, {
      action: dto.published !== undefined ? 'APP_RELEASE_PUBLISH' : 'APP_RELEASE_UPDATE',
      entityType: 'APP_RELEASE',
      entityId: id,
      metadata: dto as Record<string, unknown>,
    });

    return withTargetAudience(updated);
  }

  async deleteRelease(id: string, actorId: string) {
    const row = await this.findById(id);
    const filePath = join(RELEASES_DIR, row.storageKey);

    await this.prisma.appRelease.delete({ where: { id } });

    if (existsSync(filePath)) {
      unlinkSync(filePath);
    }

    await this.auditService.create(actorId, {
      action: 'APP_RELEASE_DELETE',
      entityType: 'APP_RELEASE',
      entityId: id,
      metadata: { fileName: row.fileName, format: row.format },
    });

    return { deleted: true, id };
  }

  async streamPortalDownload(id: string, viewer: ProfileUser | null, res: Response) {
    const row = await this.findById(id);

    if (
      row.artifactKind !== 'DISTRIBUTABLE' ||
      row.format !== 'APK' ||
      !row.published
    ) {
      throw new ForbiddenException('Download nao permitido para este artefato');
    }

    if (!this.matchesAudience(row, viewer)) {
      throw new ForbiddenException('Release nao disponivel para seu perfil');
    }

    return this.streamFile(row.storageKey, row.fileName, res);
  }

  async streamAdminDownload(id: string, actorId: string, res: Response) {
    const row = await this.findById(id);

    await this.auditService.create(actorId, {
      action: 'APP_RELEASE_DOWNLOAD',
      entityType: 'APP_RELEASE',
      entityId: id,
      metadata: { format: row.format, artifactKind: row.artifactKind },
    });

    return this.streamFile(row.storageKey, row.fileName, res);
  }

  private sha256File(filePath: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const hash = createHash('sha256');
      const stream = createReadStream(filePath);
      stream.on('data', (chunk) => hash.update(chunk));
      stream.on('end', () => resolve(hash.digest('hex')));
      stream.on('error', reject);
    });
  }

  private streamFile(storageKey: string, fileName: string, res: Response) {
    const filePath = join(RELEASES_DIR, storageKey);

    if (!existsSync(filePath)) {
      throw new NotFoundException('Arquivo nao encontrado no storage');
    }

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);

    return new Promise<void>((resolve, reject) => {
      const stream = createReadStream(filePath);
      stream.on('error', reject);
      stream.on('end', () => resolve());
      stream.pipe(res);
    });
  }
}
