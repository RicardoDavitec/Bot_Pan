import { useEffect, useState } from 'react';
import {
  PWA_ANDROID_PWA_INSTALL_STEPS,
  PWA_DESKTOP_INSTALL_STEPS,
  PWA_IOS_ALARM_NOTE,
  PWA_SAFARI_INSTALL_STEPS,
  PWA_SAFARI_INSTALL_TITLE,
  detectPwaInstallSurface,
  isStandaloneDisplay,
  type PwaInstallSurface,
} from '../../lib/pwa-install-guide';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

const TITLES: Record<PwaInstallSurface, string> = {
  ios: PWA_SAFARI_INSTALL_TITLE,
  android: 'Como instalar a PWA no Android',
  desktop: 'Como instalar no computador ou tablet',
};

const STEPS: Record<PwaInstallSurface, readonly string[]> = {
  ios: PWA_SAFARI_INSTALL_STEPS,
  android: PWA_ANDROID_PWA_INSTALL_STEPS,
  desktop: PWA_DESKTOP_INSTALL_STEPS,
};

export function PwaSafariGuide() {
  const installed = isStandaloneDisplay();
  const [surface, setSurface] = useState<PwaInstallSurface>('desktop');
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installMessage, setInstallMessage] = useState<string | null>(null);

  useEffect(() => {
    setSurface(detectPwaInstallSurface());
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    setPromptEvent(null);
    setInstallMessage(
      choice.outcome === 'accepted'
        ? 'Instalação iniciada. Abra o atalho VitaGuard.'
        : 'Instalação cancelada. Você ainda pode usar o menu do navegador.',
    );
  }

  return (
    <div className="card elemento" data-maint-id="csafa1">
      <span className="maint-tag">csafa1</span>
      <h2>{TITLES[surface]}</h2>
      {installed ? (
        <p className="alert" role="status">
          Este atalho já parece estar em modo app. Pode usar o VitaGuard web daqui.
        </p>
      ) : (
        <ol className="pwa-safari-steps">
          {STEPS[surface].map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      )}
      {surface !== 'ios' && promptEvent && !installed && (
        <p>
          <button type="button" className="btn btn-primary" onClick={() => void install()}>
            Instalar VitaGuard neste aparelho
          </button>
        </p>
      )}
      {surface !== 'ios' && !promptEvent && !installed && (
        <p className="muted">
          Se o botão de instalar não aparecer, use o menu do Chrome ou do Edge: Instalar aplicativo
          ou Adicionar à tela inicial. No iPad, o caminho é o Safari, igual ao iPhone.
        </p>
      )}
      {installMessage && <p className="alert" role="status">{installMessage}</p>}
      <p className="muted">{PWA_IOS_ALARM_NOTE}</p>
      <p className="muted">
        Sem conta Apple Developer. No iPhone e no iPad a instalação é um atalho do Safari. Proteção
        avançada (sirene com o app fechado) continua apenas no APK Android.
      </p>
    </div>
  );
}
