type EmergencyAlarmBannerProps = {
  visible: boolean;
  eventType: string;
  createdAt: string;
  audioReady: boolean;
  soundEnabled: boolean;
  onDismiss: () => void;
  onUnlockAudio: () => void;
};

export function EmergencyAlarmBanner({
  visible,
  eventType,
  createdAt,
  audioReady,
  soundEnabled,
  onDismiss,
  onUnlockAudio,
}: EmergencyAlarmBannerProps) {
  if (!visible) return null;

  const label = eventType === 'PANIC' ? 'PANICO' : 'SAUDE';

  return (
    <div className={`alarm-banner elemento ${eventType === 'PANIC' ? 'alarm-banner-panic' : 'alarm-banner-health'}`} data-maint-id="qalar1">
      <span className="maint-tag">qalar1</span>
      <div>
        <strong>ALERTA IMEDIATO: {label}</strong>
        <div className="small">Novo evento em {new Date(createdAt).toLocaleTimeString('pt-BR')}</div>
        {soundEnabled && !audioReady && (
          <div className="alarm-audio-hint">
            O navegador bloqueou o som automatico.{' '}
            <button type="button" className="alarm-audio-hint-btn" onClick={onUnlockAudio}>
              Clique para ativar o alarme sonoro
            </button>
          </div>
        )}
      </div>
      <button className="btn btn-sm btn-ghost" type="button" onClick={onDismiss}>
        Silenciar alerta
      </button>
    </div>
  );
}
