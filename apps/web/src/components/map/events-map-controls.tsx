import {
  DEFAULT_STATION_VISIBILITY,
  DEFAULT_TRAIL_VISIBILITY,
  type EventFilter,
  type StationVisibility,
  type TrailVisibility,
  trailsAllEnabled,
} from '../../lib/events-map-filters';

type EventsMapControlsProps = {
  trailVisibility: TrailVisibility;
  stationVisibility: StationVisibility;
  eventFilter: EventFilter;
  onTrailVisibilityChange: (next: TrailVisibility) => void;
  onStationVisibilityChange: (next: StationVisibility) => void;
  compact?: boolean;
};

function ToggleChip({
  active,
  label,
  onClick,
  title,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      className={`btn btn-sm ${active ? 'btn-primary' : 'btn-ghost'}`}
      onClick={onClick}
      title={title}
      aria-pressed={active}
    >
      {label}
    </button>
  );
}

export function EventsMapControls({
  trailVisibility,
  stationVisibility,
  eventFilter,
  onTrailVisibilityChange,
  onStationVisibilityChange,
  compact = false,
}: EventsMapControlsProps) {
  const allTrails = trailsAllEnabled(trailVisibility);

  function setAllTrails(enabled: boolean) {
    onTrailVisibilityChange({
      healthStations: enabled,
      panicStations: enabled,
      users: enabled,
    });
  }

  const filterHint =
    eventFilter === 'PANIC'
      ? 'Estações móveis: viaturas (pânico)'
      : eventFilter === 'HEALTH'
        ? 'Estações móveis: saúde'
        : 'Estações móveis: pânico + saúde';

  return (
    <div className={`events-map-controls elemento ${compact ? 'events-map-controls--compact' : ''}`} data-maint-id="cctrl1">
      <span className="maint-tag">cctrl1</span>
      <div className="events-map-controls-group">
        <span className="events-map-controls-label">Trilhas</span>
        <ToggleChip
          active={allTrails}
          label="Todos"
          title="Exibir ou ocultar todas as trilhas"
          onClick={() => setAllTrails(!allTrails)}
        />
        <ToggleChip
          active={trailVisibility.panicStations}
          label="Pânico"
          title="Trilha das viaturas policiais"
          onClick={() =>
            onTrailVisibilityChange({
              ...trailVisibility,
              panicStations: !trailVisibility.panicStations,
            })
          }
        />
        <ToggleChip
          active={trailVisibility.healthStations}
          label="Saúde"
          title="Trilha das unidades de saúde móvel"
          onClick={() =>
            onTrailVisibilityChange({
              ...trailVisibility,
              healthStations: !trailVisibility.healthStations,
            })
          }
        />
        <ToggleChip
          active={trailVisibility.users}
          label="Usuários"
          title="Trilha dos alertas de usuários (pânico/saúde)"
          onClick={() =>
            onTrailVisibilityChange({
              ...trailVisibility,
              users: !trailVisibility.users,
            })
          }
        />
      </div>

      <div className="events-map-controls-group">
        <span className="events-map-controls-label">Estações paradas</span>
        <ToggleChip
          active={stationVisibility.showAtOperationalBase}
          label="Base operacional"
          title="Exibir estações móveis na base operacional"
          onClick={() =>
            onStationVisibilityChange({
              ...stationVisibility,
              showAtOperationalBase: !stationVisibility.showAtOperationalBase,
            })
          }
        />
        <ToggleChip
          active={stationVisibility.showInGarage}
          label="Garagem"
          title="Exibir estações móveis na garagem"
          onClick={() =>
            onStationVisibilityChange({
              ...stationVisibility,
              showInGarage: !stationVisibility.showInGarage,
            })
          }
        />
      </div>

      {!compact && <span className="events-map-controls-hint muted small">{filterHint}</span>}
    </div>
  );
}

export { DEFAULT_TRAIL_VISIBILITY, DEFAULT_STATION_VISIBILITY };
