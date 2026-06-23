import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { hasCapability } from '../../lib/permissions';

type AppRelease = {
  id: string;
  platform: string;
  variant: string;
  artifactKind: string;
  format: string;
  storeTarget?: string | null;
  version: string;
  buildNumber: number;
  fileName: string;
  fileSize: number;
  sha256: string;
  releaseNotes?: string | null;
  storeUploadStatus?: string | null;
  targetAudience: string;
  published: boolean;
  publishedAt?: string | null;
  source: string;
  createdAt: string;
};

type Tab = 'apk' | 'store';

const VARIANTS = ['mainline', 'vitaguard', 'paralelo'] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value?: string | null): string {
  if (!value) return '-';
  return new Date(value).toLocaleString('pt-BR');
}

export function AdminDistributionPage() {
  const { apiClient, accessToken, user } = useAuth();
  const [tab, setTab] = useState<Tab>('apk');
  const [releases, setReleases] = useState<AppRelease[]>([]);
  const [storeArchives, setStoreArchives] = useState<AppRelease[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [variant, setVariant] = useState<string>('vitaguard');
  const [version, setVersion] = useState('');
  const [buildNumber, setBuildNumber] = useState('');
  const [releaseNotes, setReleaseNotes] = useState('');
  const [targetAudience, setTargetAudience] = useState('ALL');
  const [published, setPublished] = useState(false);
  const [artifactKind, setArtifactKind] = useState<'DISTRIBUTABLE' | 'STORE_ARCHIVE'>('DISTRIBUTABLE');
  const [storeUploadStatus, setStoreUploadStatus] = useState('PENDING');

  const canDelete = hasCapability(user, 'admin.releases.delete');

  const apkReleases = useMemo(
    () => releases.filter((r) => r.artifactKind === 'DISTRIBUTABLE'),
    [releases],
  );

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [all, archives] = await Promise.all([
        apiClient.request<AppRelease[]>('/admin/app-releases'),
        apiClient.request<AppRelease[]>('/admin/app-releases/store-archives'),
      ]);
      setReleases(all);
      setStoreArchives(archives);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar releases');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [apiClient]);

  async function handleUpload(event: FormEvent) {
    event.preventDefault();
    if (!file || !version || !buildNumber) {
      setError('Preencha arquivo, versao e build number');
      return;
    }

    setUploading(true);
    setError(null);
    setMessage(null);

    try {
      const form = new FormData();
      form.append('file', file);
      form.append('variant', variant);
      form.append('version', version);
      form.append('buildNumber', buildNumber);
      form.append('artifactKind', artifactKind);
      if (releaseNotes) form.append('releaseNotes', releaseNotes);

      if (artifactKind === 'DISTRIBUTABLE') {
        form.append('targetAudience', targetAudience);
        form.append('published', String(published));
      } else {
        form.append('storeUploadStatus', storeUploadStatus);
      }

      const response = await fetch('/api/admin/app-releases', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
        credentials: 'include',
        body: form,
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      setMessage('Release enviada com sucesso');
      setFile(null);
      setVersion('');
      setBuildNumber('');
      setReleaseNotes('');
      setPublished(false);
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha no upload');
    } finally {
      setUploading(false);
    }
  }

  async function togglePublished(release: AppRelease) {
    try {
      await apiClient.request(`/admin/app-releases/${release.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ published: !release.published }),
      });
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao atualizar publicacao');
    }
  }

  async function updateStoreStatus(release: AppRelease, status: string) {
    try {
      await apiClient.request(`/admin/app-releases/${release.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ storeUploadStatus: status }),
      });
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao atualizar status');
    }
  }

  async function handleDownload(release: AppRelease) {
    if (!accessToken) return;

    const response = await fetch(`/api/admin/app-releases/${release.id}/download`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      credentials: 'include',
    });

    if (!response.ok) {
      setError(await response.text());
      return;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = release.fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function handleDelete(id: string) {
    if (!window.confirm('Excluir esta release permanentemente?')) return;

    try {
      await apiClient.request(`/admin/app-releases/${id}`, { method: 'DELETE' });
      await loadData();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao excluir');
    }
  }

  useEffect(() => {
    setArtifactKind(tab === 'apk' ? 'DISTRIBUTABLE' : 'STORE_ARCHIVE');
  }, [tab]);

  return (
    <section>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Centro de Distribuicao</h1>
            <p className="muted">Gerencie APK para usuarios e arquivos de loja (AAB/IPA) como backup interno.</p>
            <p className="muted small">
              O app mobile consulta <code>GET /app-releases/latest</code> no bootstrap. Mantenha o APK publicado
              com <strong>buildNumber</strong> maior que a versao em circulacao.
            </p>
          </div>
          <Link to="/portal/app" className="btn btn-primary">
            Abrir portal de download (APK)
          </Link>
        </div>
      </header>

      <div className="tab-bar">
        <button
          type="button"
          className={tab === 'apk' ? 'btn btn-primary' : 'btn btn-ghost'}
          onClick={() => setTab('apk')}
        >
          Distribuicao APK
        </button>
        <button
          type="button"
          className={tab === 'store' ? 'btn btn-primary' : 'btn btn-ghost'}
          onClick={() => setTab('store')}
        >
          Arquivo de Lojas
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="card">
        <h2>{tab === 'apk' ? 'Upload APK (distribuivel)' : 'Upload AAB / IPA (backup de loja)'}</h2>
        <form className="form" onSubmit={(e) => void handleUpload(e)}>
          <label>
            Arquivo
            <input
              type="file"
              accept={tab === 'apk' ? '.apk' : '.aab,.ipa'}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
            />
          </label>

          <label>
            Variante
            <select value={variant} onChange={(e) => setVariant(e.target.value)}>
              {VARIANTS.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </label>

          <label>
            Versao
            <input value={version} onChange={(e) => setVersion(e.target.value)} required />
          </label>

          <label>
            Build number
            <input
              type="number"
              min={1}
              value={buildNumber}
              onChange={(e) => setBuildNumber(e.target.value)}
              required
            />
          </label>

          <label>
            Notas da versao
            <textarea value={releaseNotes} onChange={(e) => setReleaseNotes(e.target.value)} rows={3} />
          </label>

          {tab === 'apk' ? (
            <>
              <label>
                Publico
                <select value={targetAudience} onChange={(e) => setTargetAudience(e.target.value)}>
                  <option value="ALL">Todos</option>
                  <option value="USER">Titulares</option>
                  <option value="CONTACT">Contatos</option>
                </select>
              </label>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={published}
                  onChange={(e) => setPublished(e.target.checked)}
                />
                Publicar imediatamente no portal
              </label>
            </>
          ) : (
            <label>
              Status na loja
              <select value={storeUploadStatus} onChange={(e) => setStoreUploadStatus(e.target.value)}>
                <option value="PENDING">Pendente upload</option>
                <option value="UPLOADED">Enviado a console</option>
                <option value="PUBLISHED">Publicado na loja</option>
              </select>
            </label>
          )}

          <button type="submit" className="btn btn-primary" disabled={uploading}>
            {uploading ? 'Enviando...' : 'Enviar release'}
          </button>
        </form>
      </div>

      {loading ? (
        <p className="muted">Carregando...</p>
      ) : tab === 'apk' ? (
        <div className="card">
          <h3>APKs registrados</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Versao</th>
                <th>Build</th>
                <th>Variante</th>
                <th>Publicado</th>
                <th>Fonte</th>
                <th>Tamanho</th>
                <th>Acoes</th>
              </tr>
            </thead>
            <tbody>
              {apkReleases.map((release) => (
                <tr key={release.id}>
                  <td>{release.version}</td>
                  <td>{release.buildNumber}</td>
                  <td>{release.variant}</td>
                  <td>{release.published ? 'Sim' : 'Nao'}</td>
                  <td>{release.source}</td>
                  <td>{formatBytes(release.fileSize)}</td>
                  <td className="table-actions">
                    <button type="button" className="btn btn-sm" onClick={() => void togglePublished(release)}>
                      {release.published ? 'Despublicar' : 'Publicar'}
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => void handleDownload(release)}>
                      Baixar
                    </button>
                    {canDelete && (
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => void handleDelete(release.id)}>
                        Excluir
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <p className="muted small">Backup interno — nao distribuivel a usuarios finais.</p>
          <table className="data-table">
            <thead>
              <tr>
                <th>Formato</th>
                <th>Loja</th>
                <th>Versao</th>
                <th>Build</th>
                <th>Status</th>
                <th>Data</th>
                <th>Acoes</th>
              </tr>
            </thead>
            <tbody>
              {storeArchives.map((release) => (
                <tr key={release.id}>
                  <td>
                    <span className="badge badge-active">{release.format}</span>
                  </td>
                  <td>{release.storeTarget ?? '-'}</td>
                  <td>{release.version}</td>
                  <td>{release.buildNumber}</td>
                  <td>
                    <select
                      value={release.storeUploadStatus ?? 'PENDING'}
                      onChange={(e) => void updateStoreStatus(release, e.target.value)}
                    >
                      <option value="PENDING">Pendente</option>
                      <option value="UPLOADED">Enviado</option>
                      <option value="PUBLISHED">Publicado</option>
                    </select>
                  </td>
                  <td>{formatDate(release.createdAt)}</td>
                  <td className="table-actions">
                    <button type="button" className="btn btn-sm" onClick={() => void handleDownload(release)}>
                      Baixar
                    </button>
                    {canDelete && (
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => void handleDelete(release.id)}>
                        Excluir
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
