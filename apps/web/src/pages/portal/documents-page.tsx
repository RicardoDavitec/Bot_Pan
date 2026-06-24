const DOCUMENT_LINKS = [
  { href: '/politicas/privacidade/', label: 'Política de uso e privacidade' },
  { href: '/politicas/permissoes/', label: 'Permissões do aplicativo' },
  { href: '/politicas/exclusao-conta/', label: 'Descadastramento / exclusão de dados' },
  { href: '/politicas/csae/', label: 'Padrões contra abuso e exploração infantil (CSAE)' },
  { href: '/termos/', label: 'Termos de uso' },
];

export function PortalDocumentsPage() {
  return (
    <section>
      <header className="page-header">
        <h1>Documentos Públicos</h1>
        <p className="muted">Políticas, termos e documentos de conformidade do aplicativo.</p>
      </header>

      <div className="card">
        <ul className="document-links">
          {DOCUMENT_LINKS.map((item) => (
            <li key={item.href}>
              <a href={item.href} target="_blank" rel="noreferrer">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
