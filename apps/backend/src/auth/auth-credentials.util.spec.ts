import { normalizeCpf, normalizeEmail, isBcryptHash } from './auth-credentials.util';

describe('auth-credentials.util', () => {
  it('normalizeEmail trims and lowercases', () => {
    expect(normalizeEmail('  User@Example.COM ')).toBe('user@example.com');
  });

  it('normalizeCpf keeps only digits', () => {
    expect(normalizeCpf('123.456.789-01')).toBe('12345678901');
  });

  it('isBcryptHash accepts valid bcrypt hashes', () => {
    expect(isBcryptHash('$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy')).toBe(true);
    expect(isBcryptHash('plaintext')).toBe(false);
    expect(isBcryptHash('')).toBe(false);
  });
});
