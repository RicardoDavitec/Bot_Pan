import { useEffect } from 'react';
import operadorHtml from '../../manuais/operador.html?raw';

/** Manual do operador, só na rota autenticada do painel (F1.S1.P9). */
export function AdminHelpPage() {
  useEffect(() => {
    document.title = 'Ajuda';
  }, []);

  return (
    <section className="card">
      <h1>Ajuda do operador</h1>
      <iframe
        title="Manual do operador"
        srcDoc={operadorHtml}
        style={{ width: '100%', minHeight: '70vh', border: '1px solid #ddd' }}
      />
    </section>
  );
}
