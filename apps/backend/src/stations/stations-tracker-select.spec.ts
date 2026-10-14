import { Prisma } from '@prisma/client';
import { trackerUserSelect } from './stations.service';

describe('trackerUserSelect (GET /stations/me 500)', () => {
  it('só seleciona campos que existem no model User', () => {
    const userFields = Object.values(Prisma.UserScalarFieldEnum) as string[];
    for (const field of Object.keys(trackerUserSelect)) {
      expect(userFields).toContain(field);
    }
  });

  it('expõe o status da conta (accountStatus), não o legado active', () => {
    expect(trackerUserSelect).toHaveProperty('accountStatus', true);
    expect(trackerUserSelect).not.toHaveProperty('active');
  });
});
