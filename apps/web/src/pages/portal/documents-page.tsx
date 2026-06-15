const DOCUMENT_LINKS = [
  { href: '/politicas/privacidade/', label: 'Politica de uso e privacidade' },
  { href: '/politicas/permissoes/', label: 'Permissoes do aplicativo' },
  { href: '/politicas/exclusao-conta/', label: 'Descadastramento / exclusao de dados' },
  { href: '/politicas/csae/', label: 'Padroes contra abuso e exploracao infantil (CSAE)' },
  { href: '/termos/', label: 'Termos de uso' },
];

export function PortalDocumentsPage() {
  return (
    <section>
      <header className="page-header">
        <h1>Documentos Publicos</h1>
        <p className="muted">Politicas, termos e documentos de conformidade do aplicativo.</p>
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
