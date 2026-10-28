import { PWA_SAFARI_INSTALL_STEPS, PWA_SAFARI_INSTALL_TITLE, isStandaloneDisplay } from '../../lib/pwa-install-guide';

export function PwaSafariGuide() {
  const installed = isStandaloneDisplay();

  return (
    <div className="card">
      <h2>{PWA_SAFARI_INSTALL_TITLE}</h2>
      {installed ? (
        <p className="alert" role="status">
          Este atalho ja parece estar em modo app (standalone). Pode usar o VitaGuard web daqui.
        </p>
      ) : (
        <ol className="pwa-safari-steps">
          {PWA_SAFARI_INSTALL_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      <p className="muted">
        Sem conta Apple Developer. A instalacao e so um atalho do Safari. Protecao avancada continua
        apenas no APK Android.
      </p>
    </div>
  );
}
