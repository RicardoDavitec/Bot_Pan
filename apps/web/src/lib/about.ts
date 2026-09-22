import pkg from '../../package.json';

export const WEB_PANEL = {
  name: 'Safe Vida — Botão do Pânico',
  version: `${pkg.version} (build ${pkg.panelBuild})`,
  url: 'https://panico.franca.sp.gov.br',
  package: pkg.name,
  description:
    'Painel web de operação do Botão do Pânico: eventos ao vivo, usuários, contatos, cuidadores, estações e chat com o SAMU.',
};

export const MOBILE_APP = {
  name: 'VitaGuard',
  version: '2.13',
  package: 'br.gov.sp.franca.vitaguard',
  description:
    'Aplicativo de assistência em saúde e botão do pânico: alerta de emergência, contatos, cuidadores e comunicação com o SAMU.',
};

export const CREDITS = {
  development: 'Departamento de Informática da Prefeitura Municipal de Franca',
  copyright: 'Copyright 2026',
  responsibility: 'Analista Dr. Ricardo David',
};
