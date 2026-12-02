import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import operadorHtml from '../../manuais/operador.html?raw';

/** Manual do operador, só na rota autenticada do painel (F1.S1.P9). */
export function AdminHelpPage() {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const location = useLocation();

  const scrollToAnchor = useCallback(() => {
    const frame = frameRef.current;
    const id = location.hash.replace(/^#/, '');
    if (!frame || !id) return;
    frame.contentDocument?.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, [location.hash]);

  useEffect(() => {
    document.title = 'Ajuda';
  }, []);

  useEffect(() => {
    scrollToAnchor();
  }, [scrollToAnchor]);

  return (
    <section className="card">
      <h1>Ajuda do operador</h1>
      <iframe
        ref={frameRef}
        title="Manual do operador"
        srcDoc={operadorHtml}
        onLoad={scrollToAnchor}
        style={{ width: '100%', minHeight: '70vh', border: '1px solid #ddd' }}
      />
    </section>
  );
}
