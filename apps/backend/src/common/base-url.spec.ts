import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';
import { resolveBaseUrl } from './base-url';

describe('resolveBaseUrl (S1.P3 / SUG-003)', () => {
  const prev = { BASE_URL: process.env.BASE_URL, NODE_ENV: process.env.NODE_ENV };
  afterEach(() => {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it('usa BASE_URL sem barra final', () => {
    process.env.BASE_URL = 'https://api-panico.franca.sp.gov.br/';
    expect(resolveBaseUrl()).toBe('https://api-panico.franca.sp.gov.br');
  });

  it('produção sem BASE_URL: falha no boot', () => {
    delete process.env.BASE_URL;
    process.env.NODE_ENV = 'production';
    expect(() => resolveBaseUrl()).toThrow(/BASE_URL obrigatoria/);
  });

  it('BASE_URL sem esquema http(s): falha', () => {
    process.env.BASE_URL = 'evil.com';
    expect(() => resolveBaseUrl()).toThrow(/BASE_URL invalida/);
  });

  it('nenhum código do backend monta URL a partir de X-Forwarded-Host ou Host do cliente', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path);
        else if (path.endsWith('.ts') && !path.endsWith('.spec.ts')) {
          const src = readFileSync(path, 'utf8');
          if (/x-forwarded-host|headers\.host\b|req\.get\(\s*['"]host['"]\s*\)/i.test(src)) offenders.push(path);
        }
      }
    };
    walk(join(__dirname, '..'));
    expect(offenders).toEqual([]);
  });
});
