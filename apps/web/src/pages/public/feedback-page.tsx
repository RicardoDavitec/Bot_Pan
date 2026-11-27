import { FormEvent, useState } from 'react';

const CANAL = 'https://panico.franca.sp.gov.br/fale-conosco';

export function FeedbackPage() {
  const [kind, setKind] = useState<'correcao' | 'duvida'>('correcao');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          message,
          contact: contact.trim() || undefined,
        }),
      });
      if (!res.ok) throw new Error('Não foi possível enviar. Tente de novo em instantes.');
      setMessage('');
      setContact('');
      setNotice('Recebemos a sua mensagem. Obrigado.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao enviar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <h2>Fale conosco</h2>
      <p>Use esta página para sugerir uma correção nos manuais ou no aplicativo. Não envie senha nem dados de saúde.</p>
      <p className="muted">Canal: {CANAL}</p>
      {notice && <div className="alert">{notice}</div>}
      {error && <div className="alert alert-error">{error}</div>}
      <form className="elemento" onSubmit={(event) => void submit(event)} data-maint-id="efale1">
        <span className="maint-tag">efale1</span>
        <label>
          Assunto
          <select value={kind} onChange={(e) => setKind(e.target.value as 'correcao' | 'duvida')}>
            <option value="correcao">Sugerir correção</option>
            <option value="duvida">Dúvida</option>
          </select>
        </label>
        <label>
          Mensagem
          <textarea required minLength={10} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
        </label>
        <label>
          Contato (opcional)
          <input value={contact} maxLength={120} onChange={(e) => setContact(e.target.value)} />
        </label>
        <button type="submit" disabled={busy}>
          {busy ? 'Enviando…' : 'Enviar'}
        </button>
      </form>
    </section>
  );
}

export const URL_CANAL_FEEDBACK = CANAL;
