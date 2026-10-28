import { isSelfAlertRecipient, samePhone } from './self-alert-recipients';

describe('isSelfAlertRecipient', () => {
  it('exclui titular e quem disparou', () => {
    expect(isSelfAlertRecipient('tit', 'tit', 'tit')).toBe(true);
    expect(isSelfAlertRecipient('cuid', 'tit', 'cuid')).toBe(true);
    expect(isSelfAlertRecipient('contato', 'tit', 'tit')).toBe(false);
  });
});

describe('samePhone', () => {
  it('compara so digitos e ignora telefone curto', () => {
    expect(samePhone('(16) 99999-0000', '16999990000')).toBe(true);
    expect(samePhone('123', '123')).toBe(false);
    expect(samePhone(null, '16999990000')).toBe(false);
  });
});
