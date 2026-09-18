import { detectMobileViewport, sosRequiresGps } from './sos-gps-policy';

describe('sos-gps-policy (I6)', () => {
  it('FIXA / desktop nao exige GPS', () => {
    expect(sosRequiresGps('FIXED', true)).toBe(false);
    expect(sosRequiresGps(null, false)).toBe(false);
  });

  it('MOVEL ou viewport touch exige GPS', () => {
    expect(sosRequiresGps('MOBILE', false)).toBe(true);
    expect(sosRequiresGps(null, true)).toBe(true);
    expect(detectMobileViewport({ coarsePointer: true, userAgent: 'Mozilla' })).toBe(true);
    expect(detectMobileViewport({ userAgent: 'iPhone' })).toBe(true);
  });
});
