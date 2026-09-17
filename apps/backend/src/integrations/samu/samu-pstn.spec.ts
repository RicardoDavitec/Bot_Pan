import { buildSamuPstnHref } from './samu-pstn';

describe('buildSamuPstnHref (I5.P1)', () => {
  it('gera tel:192 e nao menciona Twilio', () => {
    expect(buildSamuPstnHref('192')).toBe('tel:192');
    expect(buildSamuPstnHref(undefined)).toBe('tel:192');
    expect(buildSamuPstnHref('192')).not.toMatch(/twilio/i);
  });
});
