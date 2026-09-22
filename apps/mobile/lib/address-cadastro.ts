export const SUS_ADDRESS_NOTICE =
  'Dados cadastrais de usuários Saúde e pânico & saúde serão importados e sobrepostos pelo cadastro SUS. Alterações de endereço aqui não alteram o cadastro no SUS.';

export const SKIP_ADDRESS_LABEL = 'NÃO quero informar dados cadastrais de endereço agora.';

export const SKIP_ADDRESS_WARNING =
  'A ausência das informações cadastrais dificulta e atrasa o atendimento de socorro, e pode impedi-lo.';

export function missingAddressMessage(fields: {
  cep: string;
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
}): string | null {
  const cep = fields.cep.replace(/\D/g, '');
  if (cep.length !== 8) return 'Informe o CEP com 8 dígitos.';
  if (!fields.street.trim()) return 'Informe a rua.';
  if (!fields.number.trim()) return 'Informe o número.';
  if (!fields.neighborhood.trim()) return 'Informe o bairro.';
  if (!fields.city.trim()) return 'Informe a cidade.';
  if (fields.state.trim().length !== 2) return 'Informe a UF com 2 letras.';
  return null;
}
