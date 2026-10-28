import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import {
  PWA_CIENCIA_LIMITACOES,
  resolveBrowserInstallTarget,
  writeInstallTargetOverride,
  type InstallTarget,
} from '../../lib/install-target';
import { formatReleaseCreatedAt } from '../../lib/release-date';

type AppRelease = {
  id: string;
  variant: string;
  format: string;
  version: string;
  buildNumber: number;
  fileName: string;
  fileSize: number;
  sha256: string;
  releaseNotes?: string | null;
  publishedAt?: string | null;
  createdAt: string;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AppDownloadPage() {
  const { apiClient, accessToken } = useAuth();
  const [releases, setReleases] = useState<AppRelease[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [copiedSha, setCopiedSha] = useState(false);
  const [target, setTarget] = useState<InstallTarget>(() =>
    typeof window !== 'undefined' ? resolveBrowserInstallTarget(window.localStorage) : 'pwa',
  );

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiClient.request<AppRelease[]>('/app-releases');
        if (mounted) setReleases(data);
      } catch (e) {
        if (mounted) {
          setError(e instanceof Error ? e.message : 'Falha ao carregar versões publicadas');
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();
    return () => {
      mounted = false;
    };
  }, [apiClient]);

  const recommended = useMemo(() => {
    const preferred = releases.find((r) => r.variant === 'vitaguard' || r.variant === 'mainline');
    return preferred ?? releases[0] ?? null;
  }, [releases]);

  function applyOverride(next: InstallTarget) {
    writeInstallTargetOverride(next, window.localStorage);
    setTarget(next);
  }

  function clearOverride() {
    writeInstallTargetOverride(null, window.localStorage);
    setTarget(resolveBrowserInstallTarget(window.localStorage));
  }

  async function handleDownload(release: AppRelease) {
    if (!accessToken) return;

    setDownloadingId(release.id);
    try {
      const response = await fetch(`/api/app-releases/${release.id}/download`, {
        headers: { Authorization: `Bearer ${accessToken}` },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = release.fileName || `safe-vida_${release.version}.apk`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha no download');
    } finally {
      setDownloadingId(null);
    }
  }

  async function copySha(sha: string) {
    await navigator.clipboard.writeText(sha);
    setCopiedSha(true);
    window.setTimeout(() => setCopiedSha(false), 2000);
  }

  const showApk = target === 'apk';

  return (
    <section>
      <header className="page-header">
        <h1>Instalação do App</h1>
        <p className="muted">
          {showApk
            ? 'Detectamos Android: use o aplicativo completo (APK).'
            : 'Para iPhone e outros aparelhos: use a versão web (PWA).'}
        </p>
      </header>

      <div className="card portal-install-switch" role="group" aria-label="Escolher forma de instalação">
        <p className="muted">
          Destino atual: <strong>{showApk ? 'APK Android' : 'PWA (navegador)'}</strong>
        </p>
        <div className="release-actions">
          <button
            type="button"
            className={`btn ${showApk ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => applyOverride('apk')}
          >
            Baixar APK (Android)
          </button>
          <button
            type="button"
            className={`btn ${!showApk ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => applyOverride('pwa')}
          >
            Usar no navegador (PWA)
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={clearOverride}>
            Usar detecção automática
          </button>
        </div>
      </div>

      {!showApk && (
        <div className="card">
          <h2>Versão web (PWA)</h2>
          <p className="alert" role="note">
            {PWA_CIENCIA_LIMITACOES}
          </p>
          <div className="release-actions">
            <Link to="/pwa" className="btn btn-primary">
              Abrir VitaGuard web
            </Link>
          </div>
          <details className="install-help">
            <summary>Como adicionar à Tela de Início (iPhone)</summary>
            <ol>
              <li>Abra esta página no Safari.</li>
              <li>Toque em Compartilhar.</li>
              <li>Escolha &quot;Adicionar à Tela de Início&quot;.</li>
              <li>Abra o atalho VitaGuard para usar em modo app.</li>
            </ol>
          </details>
        </div>
      )}

      {showApk && (
        <>
          {loading && <p className="muted">Carregando versões disponíveis...</p>}
          {error && <div className="alert alert-error">{error}</div>}

          {!loading && !recommended && (
            <div className="card">
              <p>Nenhuma versão publicada disponível no momento.</p>
            </div>
          )}

          {recommended && (
            <div className="card">
              <h2>Versão recomendada (APK)</h2>
              <dl className="release-meta">
                <div>
                  <dt>Versão</dt>
                  <dd>{recommended.version}</dd>
                </div>
                <div>
                  <dt>Número de build</dt>
                  <dd>{recommended.buildNumber}</dd>
                </div>
                <div>
                  <dt>Variante</dt>
                  <dd>{recommended.variant}</dd>
                </div>
                <div>
                  <dt>Tamanho</dt>
                  <dd>{formatBytes(recommended.fileSize)}</dd>
                </div>
                <div>
                  <dt>Publicado em</dt>
                  <dd>{formatReleaseCreatedAt(recommended.publishedAt ?? recommended.createdAt)}</dd>
                </div>
              </dl>

              {recommended.releaseNotes && (
                <p className="release-notes">{recommended.releaseNotes}</p>
              )}

              <div className="release-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={downloadingId === recommended.id}
                  onClick={() => void handleDownload(recommended)}
                >
                  {downloadingId === recommended.id ? 'Baixando...' : 'Baixar APK'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => void copySha(recommended.sha256)}
                >
                  {copiedSha ? 'SHA256 copiado' : 'Copiar SHA256'}
                </button>
              </div>

              <details className="install-help">
                <summary>Como instalar no Android</summary>
                <ol>
                  <li>Baixe o arquivo APK nesta página.</li>
                  <li>Abra o arquivo baixado no dispositivo.</li>
                  <li>Se solicitado, permita a instalação de fontes desconhecidas.</li>
                  <li>
                    Se a proteção do Android bloquear, toque em &quot;Ver mais&quot; e permita a
                    instalação.
                  </li>
                  <li>Se o app já estiver instalado, atualize-o para a versão mais recente.</li>
                  <li>Conclua a instalação e abra o app Safe Vida.</li>
                </ol>
              </details>
            </div>
          )}

          {releases.length > 1 && (
            <div className="card">
              <h3>Outras versões</h3>
              <CrudTableWrap>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Versão</th>
                      <th>Build</th>
                      <th>Variante</th>
                      <th>Data</th>
                      <th aria-label="Ações" />
                    </tr>
                  </thead>
                  <tbody>
                    {releases
                      .filter((r) => r.id !== recommended?.id)
                      .map((release) => (
                        <tr key={release.id}>
                          <td>{release.version}</td>
                          <td>{release.buildNumber}</td>
                          <td>{release.variant}</td>
                          <td>{formatReleaseCreatedAt(release.publishedAt ?? release.createdAt)}</td>
                          <td>
                            <button
                              type="button"
                              className="btn btn-sm"
                              disabled={downloadingId === release.id}
                              onClick={() => void handleDownload(release)}
                            >
                              Baixar
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </CrudTableWrap>
            </div>
          )}
        </>
      )}
    </section>
  );
}
