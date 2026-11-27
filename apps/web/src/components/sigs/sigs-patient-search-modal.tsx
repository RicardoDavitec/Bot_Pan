import { FormEvent, useEffect, useState } from 'react';
import { useAuth } from '../../auth/auth-context';

export type SigsPatientPick = {
  matricula: string;
  displayName: string;
  cpf: string | null;
};

type SearchType = 'nome' | 'cpf' | 'cns' | 'matricula' | 'nome_dn';
type TypeMeta = { type: SearchType; label: string; minLength: number; defaultOp: string; ops: string[] };

type SearchResult = {
  items: Array<{
    matricula: number;
    displayName: string;
    cpf: string | null;
    birthDate: string | null;
  }>;
  total: number;
  tooMany: boolean;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (patient: SigsPatientPick) => void;
  initialQuery?: string;
};

export function SigsPatientSearchModal({ open, onClose, onSelect, initialQuery = '' }: Props) {
  const { apiClient } = useAuth();
  const [types, setTypes] = useState<TypeMeta[]>([]);
  const [searchType, setSearchType] = useState<SearchType>('nome');
  const [op, setOp] = useState('contains');
  const [q, setQ] = useState(initialQuery);
  const [birthDate, setBirthDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SearchResult | null>(null);

  useEffect(() => {
    if (!open) return;
    setQ(initialQuery);
    setResult(null);
    setError(null);
    void apiClient
      .request<TypeMeta[]>('/integrations/samu/sigs/patients/search-types')
      .then(setTypes)
      .catch(() => setTypes([]));
  }, [open, initialQuery, apiClient]);

  if (!open) return null;

  const meta = types.find((t) => t.type === searchType);

  async function handleSearch(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const params = new URLSearchParams({ type: searchType, q: q.trim(), op: meta?.defaultOp || op });
      if (searchType === 'nome_dn' && birthDate) params.set('birthDate', birthDate);
      const data = await apiClient.request<SearchResult>(
        `/integrations/samu/sigs/patients/search?${params.toString()}`,
      );
      setResult(data);
      if (data.total === 0) setError('Sua pesquisa não retornou nenhum resultado.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha na consulta SIGS');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="user-detail-overlay elemento" role="dialog" aria-modal="true" onClick={onClose} data-maint-id="mpaci1">
      <span className="maint-tag">mpaci1</span>
      <div className="user-detail-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 720 }}>
        <div className="recognize-modal-header">
          <h3>Busca SIGS — Consulta de Pacientes</h3>
          <button type="button" className="btn btn-sm" onClick={onClose}>
            Fechar
          </button>
        </div>
        <form onSubmit={(e) => void handleSearch(e)} className="form-grid" style={{ marginBottom: 12 }}>
          <label>
            Tipo
            <select value={searchType} onChange={(e) => setSearchType(e.target.value as SearchType)}>
              {(types.length ? types : [
                { type: 'nome' as const, label: 'Por Nome' },
                { type: 'cpf' as const, label: 'Por CPF' },
                { type: 'matricula' as const, label: 'Por Matrícula' },
                { type: 'cns' as const, label: 'Por CNS' },
              ]).map((t) => (
                <option key={t.type} value={t.type}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Procurar
            <input value={q} onChange={(e) => setQ(e.target.value)} required />
          </label>
          {searchType === 'nome_dn' ? (
            <label>
              Data nasc.
              <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
            </label>
          ) : null}
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Consultando…' : 'Consultar'}
          </button>
        </form>
        {error ? <p className="alert alert-error">{error}</p> : null}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Matrícula</th>
                <th>Nome</th>
                <th>CPF</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {(result?.items ?? []).map((row) => (
                <tr key={row.matricula}>
                  <td>{row.matricula}</td>
                  <td>{row.displayName}</td>
                  <td>{row.cpf ?? '—'}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm btn-success"
                      onClick={() => {
                        onSelect({
                          matricula: String(row.matricula),
                          displayName: row.displayName,
                          cpf: row.cpf,
                        });
                        onClose();
                      }}
                    >
                      Selecionar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
