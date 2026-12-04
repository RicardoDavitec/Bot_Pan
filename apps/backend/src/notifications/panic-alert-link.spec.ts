import { panicAlertPublicUrl, panicAlertSmsSuffix } from './panic-alert-link';

describe('RN-034 — SMS abre o alerta por https', () => {
  const id = '11111111-2222-4333-8444-555555555555';

  it('monta a URL publica do alerta', () => {
    expect(panicAlertPublicUrl(id)).toBe(`https://panico.franca.sp.gov.br/alerta/${id}`);
  });

  it('omite o link sem id', () => {
    expect(panicAlertSmsSuffix()).toBe('');
    expect(panicAlertSmsSuffix(null)).toBe('');
  });

  it('inclui o link https no texto do SMS', () => {
    expect(panicAlertSmsSuffix(id)).toBe(
      ` Acesse: https://panico.franca.sp.gov.br/alerta/${id}`,
    );
  });
});
