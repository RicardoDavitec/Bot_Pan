/** S1.P3 (SUG-003): única fonte da URL base da API. Nunca derivar de cabeçalho do cliente. */
export function resolveBaseUrl(): string {
  const base = (process.env.BASE_URL ?? '').trim().replace(/\/+$/, '');
  if (!base) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('BASE_URL obrigatoria em producao (SUG-003).');
    }
    return `http://localhost:${process.env.PORT ?? '3001'}`;
  }
  if (!/^https?:\/\/[^/\s]+/i.test(base)) {
    throw new Error(`BASE_URL invalida: "${base}" (esperado http(s)://host).`);
  }
  return base;
}
