import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { FitWidthSelect } from '../../components/admin/crud-filter-box';
import { CrudTableWrap } from '../../components/admin/crud-table-wrap';
import { hasCapability } from '../../lib/permissions';
import { selectWidthStyle } from '../../lib/select-fit-width';
import { formatReleaseCreatedAt } from '../../lib/release-date';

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
  audienceRoles: string[];
  audienceContacts: boolean;
  published: boolean;
  publishedAt?: string | null;
  source: string;
  createdAt: string;
};

type Tab = 'apk' | 'store';

type ApkReleaseAction = 'PUBLISH' | 'UNPUBLISH' | 'DOWNLOAD' | 'DELETE';
type StoreReleaseAction = 'DOWNLOAD' | 'DELETE';

const VARIANTS = ['mainline', 'vitaguard', 'paralelo'] as const;

const VARIANT_LABELS: Record<(typeof VARIANTS)[number], string> = {
  mainline: 'mainline',
  vitaguard: 'vitaguard',
  paralelo: 'paralelo',
};

const AUDIENCE_ROLE_OPTIONS = [
  { value: 'TITULAR', label: 'Titulares' },
  { value: 'CONTATO', label: 'Contatos' },
  { value: 'CUIDADOR', label: 'Cuidadores' },
  { value: 'OPERADOR', label: 'Operadores' },
] as const;

function audienceSummary(release: Pick<AppRelease, 'audienceRoles' | 'audienceContacts'>): string {
  const roles: string[] = AUDIENCE_ROLE_OPTIONS.filter((o) => release.audienceRoles.includes(o.value)).map((o) => o.label);
  if (release.audienceContacts) roles.push('quem é contato');
  return roles.length ? roles.join(', ') : 'Todos';
}

const STORE_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pendente upload' },
  { value: 'UPLOADED', label: 'Enviado à console' },
  { value: 'PUBLISHED', label: 'Publicado na loja' },
] as const;

function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getApkReleaseActions(release: AppRelease, canDelete: boolean): { value: ApkReleaseAction; label: string }[] {
  const actions: { value: ApkReleaseAction; label: string }[] = [
    release.published
      ? { value: 'UNPUBLISH', label: 'Despublicar' }
      : { value: 'PUBLISH', label: 'Publicar' },
    { value: 'DOWNLOAD', label: 'Baixar' },
  ];
  if (canDelete) {
    actions.push({ value: 'DELETE', label: 'Excluir' });
  }
  return actions;
}

function getStoreReleaseActions(canDelete: boolean): { value: StoreReleaseAction; label: string }[] {
  const actions: { value: StoreReleaseAction; label: string }[] = [{ value: 'DOWNLOAD', label: 'Baixar' }];
  if (canDelete) {
    actions.push({ value: 'DELETE', label: 'Excluir' });
  }
  return actions;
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
  const [audienceRoles, setAudienceRoles] = useState<string[]>([]);
  const [audienceContacts, setAudienceContacts] = useState(false);
  const [artifactKind, setArtifactKind] = useState<'DISTRIBUTABLE' | 'STORE_ARCHIVE'>('DISTRIBUTABLE');
  const [storeUploadStatus, setStoreUploadStatus] = useState('PENDING');
  const [actionResetKey, setActionResetKey] = useState(0);
  const [processingReleaseId, setProcessingReleaseId] = useState<string | null>(null);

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
      setError('Preencha arquivo, versão e número de build');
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
        form.append('audienceRoles', audienceRoles.join(','));
        form.append('audienceContacts', String(audienceContacts));
        form.append('published', 'true');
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

      setMessage(
        artifactKind === 'DISTRIBUTABLE'
          ? 'Release enviada e publicada no portal com sucesso.'
          : 'Release enviada com sucesso.',
      );
      setFile(null);
      setVersion('');
      setBuildNumber('');
      setReleaseNotes('');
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
      setError(e instanceof Error ? e.message : 'Falha ao atualizar publicação');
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

  async function executeApkAction(release: AppRelease, action: ApkReleaseAction) {
    setProcessingReleaseId(release.id);
    setError(null);
    try {
      if (action === 'PUBLISH' || action === 'UNPUBLISH') {
        await togglePublished(release);
      } else if (action === 'DOWNLOAD') {
        await handleDownload(release);
      } else if (action === 'DELETE') {
        await handleDelete(release.id);
      }
    } finally {
      setProcessingReleaseId(null);
      setActionResetKey((key) => key + 1);
    }
  }

  async function executeStoreAction(release: AppRelease, action: StoreReleaseAction) {
    setProcessingReleaseId(release.id);
    setError(null);
    try {
      if (action === 'DOWNLOAD') {
        await handleDownload(release);
      } else if (action === 'DELETE') {
        await handleDelete(release.id);
      }
    } finally {
      setProcessingReleaseId(null);
      setActionResetKey((key) => key + 1);
    }
  }

  useEffect(() => {
    setArtifactKind(tab === 'apk' ? 'DISTRIBUTABLE' : 'STORE_ARCHIVE');
  }, [tab]);

  const variantLabels = VARIANTS.map((v) => VARIANT_LABELS[v]);
  const storeStatusLabels = STORE_STATUS_OPTIONS.map((option) => option.label);

  return (
    <section>
      <header className="page-header">
        <div className="page-header-row">
          <div>
            <h1>Centro de Distribuição</h1>
            <p className="muted">Gerencie APK para usuários e arquivos de loja (AAB/IPA) como backup interno.</p>
            <p className="muted small">
              O app mobile consulta <code>GET /app-releases/latest</code> no bootstrap. Mantenha o APK publicado
              com <strong>buildNumber</strong> maior que a versão em circulação.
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
          Distribuição APK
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
        <h2>{tab === 'apk' ? 'Upload APK (distribuível)' : 'Upload AAB / IPA (backup de loja)'}</h2>
        <form className="form distribution-upload-form elemento" onSubmit={(e) => void handleUpload(e)} data-maint-id="edist1">
          <span className="maint-tag">edist1</span>
          <label className="distribution-field-file">
            Arquivo
            <input
              type="file"
              accept={tab === 'apk' ? '.apk' : '.aab,.ipa'}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              required
            />
          </label>

          <div className="distribution-upload-row">
            <label className="distribution-field-variant">
              Variante
              <FitWidthSelect
                optionLabels={variantLabels}
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
              >
                {VARIANTS.map((v) => (
                  <option key={v} value={v}>
                    {VARIANT_LABELS[v]}
                  </option>
                ))}
              </FitWidthSelect>
            </label>

            <label className="distribution-field-version">
              Versão
              <input
                className="input-version"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
                placeholder="2.09"
                maxLength={12}
                required
              />
            </label>

            <label className="distribution-field-build">
              Número de build
              <input
                className="input-numeric-5"
                type="number"
                min={1}
                value={buildNumber}
                onChange={(e) => setBuildNumber(e.target.value)}
                required
              />
            </label>

            {tab === 'apk' ? (
              <fieldset className="distribution-field-audience">
                <legend>Público (nada marcado = todos)</legend>
                {AUDIENCE_ROLE_OPTIONS.map((option) => (
                  <label key={option.value} className="distribution-audience-check">
                    <input
                      type="checkbox"
                      checked={audienceRoles.includes(option.value)}
                      onChange={(e) =>
                        setAudienceRoles((current) =>
                          e.target.checked
                            ? [...current, option.value]
                            : current.filter((role) => role !== option.value),
                        )
                      }
                    />
                    {option.label}
                  </label>
                ))}
                <label className="distribution-audience-check">
                  <input
                    type="checkbox"
                    checked={audienceContacts}
                    onChange={(e) => setAudienceContacts(e.target.checked)}
                  />
                  Quem já é contato de alguém
                </label>
              </fieldset>
            ) : (
              <label className="distribution-field-store-status">
                Status na loja
                <FitWidthSelect
                  optionLabels={storeStatusLabels}
                  value={storeUploadStatus}
                  onChange={(e) => setStoreUploadStatus(e.target.value)}
                >
                  {STORE_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </FitWidthSelect>
              </label>
            )}
          </div>

          <label className="distribution-field-notes">
            Notas da versão
            <textarea value={releaseNotes} onChange={(e) => setReleaseNotes(e.target.value)} rows={2} />
          </label>

          <p className="muted small distribution-upload-hint">
            {tab === 'apk'
              ? 'Enviar release publica o APK no portal automaticamente.'
              : 'Arquivo de backup interno — não distribuível a usuários finais.'}
          </p>

          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={uploading}>
              {uploading ? 'Enviando...' : 'Enviar release'}
            </button>
          </div>
        </form>
      </div>

      {loading ? (
        <p className="muted">Carregando...</p>
      ) : tab === 'apk' ? (
        <div className="card">
          <h3>APKs registrados</h3>
          <CrudTableWrap>
            <table className="data-table distribution-table">
              <thead>
                <tr>
                  <th>Versão</th>
                  <th>Build</th>
                  <th>Variante</th>
                  <th>Publicado</th>
                  <th>Público</th>
                  <th>Fonte</th>
                  <th>Tamanho</th>
                  <th className="acoes-col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {apkReleases.map((release) => {
                  const actions = getApkReleaseActions(release, canDelete);
                  const actionLabels = actions.map((action) => action.label);
                  const disabled = processingReleaseId === release.id;

                  return (
                    <tr key={release.id}>
                      <td>{release.version}</td>
                      <td>{release.buildNumber}</td>
                      <td>{release.variant}</td>
                      <td>{release.published ? 'Sim' : 'Não'}</td>
                      <td>{audienceSummary(release)}</td>
                      <td>{release.source}</td>
                      <td>{formatBytes(release.fileSize)}</td>
                      <td className="acoes-col">
                        <select
                          key={`${release.id}-${actionResetKey}`}
                          className="crud-action-select"
                          defaultValue=""
                          disabled={disabled}
                          style={selectWidthStyle([...actionLabels, 'Selecionar ação...'])}
                          onChange={(event) => {
                            const action = event.target.value as ApkReleaseAction;
                            if (!action) return;
                            void executeApkAction(release, action);
                          }}
                        >
                          <option value="">Selecionar ação...</option>
                          {actions.map((action) => (
                            <option key={action.value} value={action.value}>
                              {action.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CrudTableWrap>
        </div>
      ) : (
        <div className="card">
          <p className="muted small">Backup interno — não distribuível a usuários finais.</p>
          <CrudTableWrap>
            <table className="data-table distribution-table">
              <thead>
                <tr>
                  <th>Formato</th>
                  <th>Loja</th>
                  <th>Versão</th>
                  <th>Build</th>
                  <th>Status</th>
                  <th>Data</th>
                  <th className="acoes-col">Ações</th>
                </tr>
              </thead>
              <tbody>
                {storeArchives.map((release) => {
                  const actions = getStoreReleaseActions(canDelete);
                  const actionLabels = actions.map((action) => action.label);
                  const disabled = processingReleaseId === release.id;

                  return (
                    <tr key={release.id}>
                      <td>
                        <span className="badge badge-active">{release.format}</span>
                      </td>
                      <td>{release.storeTarget ?? '-'}</td>
                      <td>{release.version}</td>
                      <td>{release.buildNumber}</td>
                      <td>
                        <FitWidthSelect
                          optionLabels={storeStatusLabels}
                          value={release.storeUploadStatus ?? 'PENDING'}
                          onChange={(e) => void updateStoreStatus(release, e.target.value)}
                        >
                          <option value="PENDING">Pendente</option>
                          <option value="UPLOADED">Enviado</option>
                          <option value="PUBLISHED">Publicado</option>
                        </FitWidthSelect>
                      </td>
                      <td>{formatReleaseCreatedAt(release.createdAt)}</td>
                      <td className="acoes-col">
                        <select
                          key={`${release.id}-${actionResetKey}`}
                          className="crud-action-select"
                          defaultValue=""
                          disabled={disabled}
                          style={selectWidthStyle([...actionLabels, 'Selecionar ação...'])}
                          onChange={(event) => {
                            const action = event.target.value as StoreReleaseAction;
                            if (!action) return;
                            void executeStoreAction(release, action);
                          }}
                        >
                          <option value="">Selecionar ação...</option>
                          {actions.map((action) => (
                            <option key={action.value} value={action.value}>
                              {action.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CrudTableWrap>
        </div>
      )}
    </section>
  );
}
