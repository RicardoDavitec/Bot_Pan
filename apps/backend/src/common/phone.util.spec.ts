import { isValidBrazilPhone, isPlaceholderPhone, normalizePhoneDigits, normalizePhoneForTwilio, resolveEmergencyContactPhone } from './phone.util';

describe('phone.util', () => {
  it('normalizePhoneDigits remove formatacao e codigo do pais', () => {
    expect(normalizePhoneDigits('(16) 99173-8657')).toBe('16991738657');
    expect(normalizePhoneDigits('+5516991738657')).toBe('16991738657');
  });

  it('isValidBrazilPhone aceita 10 ou 11 digitos locais', () => {
    expect(isValidBrazilPhone('16991738657')).toBe(true);
    expect(isValidBrazilPhone('1633334444')).toBe(true);
    expect(isValidBrazilPhone('123')).toBe(false);
  });

  it('normalizePhoneForTwilio retorna E.164 BR', () => {
    expect(normalizePhoneForTwilio('16991738657')).toBe('+5516991738657');
    expect(normalizePhoneForTwilio('invalid')).toBeNull();
  });

  it('isPlaceholderPhone detecta zeros legados', () => {
    expect(isPlaceholderPhone('0000000000')).toBe(true);
    expect(isPlaceholderPhone('16991738657')).toBe(false);
  });

  it('resolveEmergencyContactPhone prioriza contato e faz fallback user', () => {
    expect(resolveEmergencyContactPhone('16991738657', '1633334444')).toBe('16991738657');
    expect(resolveEmergencyContactPhone('0000000000', '16991738657')).toBe('16991738657');
    expect(resolveEmergencyContactPhone(null, '16991738657')).toBe('16991738657');
    expect(resolveEmergencyContactPhone('0000000000', null)).toBeNull();
  });
});
