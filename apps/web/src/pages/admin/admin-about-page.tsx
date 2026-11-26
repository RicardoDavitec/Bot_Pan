import { CREDITS, MOBILE_APP, WEB_PANEL } from '../../lib/about';

function Facts({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; value: string }[];
}) {
  return (
    <section className="card" style={{ marginBottom: 16 }}>
      <h2 style={{ marginTop: 0 }}>{title}</h2>
      <dl>
        {rows.map((row) => (
          <div key={row.label} style={{ marginBottom: 8 }}>
            <dt style={{ fontWeight: 600 }}>{row.label}</dt>
            <dd style={{ margin: 0 }}>{row.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AdminAboutPage() {
  return (
    <div>
      <h1>Sobre</h1>
      <Facts
        title="Painel web"
        rows={[
          { label: 'Nome', value: WEB_PANEL.name },
          { label: 'Versão', value: WEB_PANEL.version },
          { label: 'URL', value: WEB_PANEL.url },
          { label: 'Pacote', value: WEB_PANEL.package },
          { label: 'Descrição', value: WEB_PANEL.description },
        ]}
      />
      <Facts
        title="Aplicativo"
        rows={[
          { label: 'Nome', value: MOBILE_APP.name },
          { label: 'Versão', value: MOBILE_APP.version },
          { label: 'Pacote', value: MOBILE_APP.package },
          { label: 'Descrição', value: MOBILE_APP.description },
        ]}
      />
      <section className="card" style={{ marginBottom: 16 }}>
        <h2 style={{ marginTop: 0 }}>Documentos Públicos</h2>
        <p>
          <a href="/politicas/" target="_blank" rel="noreferrer">
            Políticas de privacidade, permissões e exclusão de dados
          </a>
        </p>
        <p>
          <a href="/fale-conosco">Sugerir correção</a>
        </p>
      </section>
      <section className="card">
        <p>
          <strong>Desenvolvimento:</strong> {CREDITS.development}
        </p>
        <p>{CREDITS.copyright}</p>
        <p>
          <strong>Responsabilidade equipe técnica:</strong> {CREDITS.responsibility}
        </p>
      </section>
    </div>
  );
}
