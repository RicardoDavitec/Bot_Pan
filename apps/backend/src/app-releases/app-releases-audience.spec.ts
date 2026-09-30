import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { AppReleasesService } from './app-releases.service';
import { CreateAppReleaseDto } from './dto';

jest.mock('fs', () => ({ ...jest.requireActual('fs'), mkdirSync: jest.fn() }));

const latestRow = {
  id: 'r1',
  platform: 'ANDROID',
  variant: 'vitaguard',
  version: '2.24',
  buildNumber: 65,
  releaseNotes: null,
  publishedAt: null,
};

function service() {
  const prisma = { appRelease: { findFirst: jest.fn().mockResolvedValue(latestRow) } };
  return new AppReleasesService(prisma as never, {} as never);
}

describe('AppReleases público e build mínimo (PF6)', () => {
  const previous = process.env.APP_MIN_SUPPORTED_BUILD;
  afterEach(() => {
    if (previous === undefined) delete process.env.APP_MIN_SUPPORTED_BUILD;
    else process.env.APP_MIN_SUPPORTED_BUILD = previous;
  });

  it('latest informa minSupportedBuild padrão 65', async () => {
    delete process.env.APP_MIN_SUPPORTED_BUILD;
    const latest = await service().getLatestPublished({ platform: 'ANDROID', variant: 'vitaguard' });
    expect(latest.minSupportedBuild).toBe(65);
  });

  it('APP_MIN_SUPPORTED_BUILD sobrescreve o padrão', async () => {
    process.env.APP_MIN_SUPPORTED_BUILD = '70';
    const latest = await service().getLatestPublished({ platform: 'ANDROID', variant: 'vitaguard' });
    expect(latest.minSupportedBuild).toBe(70);
  });

  it('multipart: audienceRoles por vírgula e audienceContacts string', () => {
    const dto = plainToInstance(CreateAppReleaseDto, {
      variant: 'vitaguard',
      version: '2.24',
      buildNumber: '65',
      artifactKind: 'DISTRIBUTABLE',
      audienceRoles: 'TITULAR,CUIDADOR',
      audienceContacts: 'true',
    });
    expect(validateSync(dto)).toHaveLength(0);
    expect(dto.audienceRoles).toEqual(['TITULAR', 'CUIDADOR']);
    expect(dto.audienceContacts).toBe(true);
  });

  it('rejeita perfil fora do público permitido', () => {
    const dto = plainToInstance(CreateAppReleaseDto, {
      variant: 'vitaguard',
      version: '2.24',
      buildNumber: '65',
      artifactKind: 'DISTRIBUTABLE',
      audienceRoles: 'ADMIN_MASTER',
    });
    expect(validateSync(dto).map((e) => e.property)).toContain('audienceRoles');
  });
});
