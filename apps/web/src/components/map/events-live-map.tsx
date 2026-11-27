import { GoogleMap, InfoWindow, MarkerF, useJsApiLoader } from '@react-google-maps/api';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GM_AUTH_FAILURE_EVENT, hasGoogleMapsAuthFailure } from '../../lib/google-maps-auth';
import { countSuspectPoints, toGoogleMapsPath } from '../../lib/location-trail';
import { userAlertTrailStyle } from '../../lib/event-trail-styles';
import {
  shouldShowStationTrail,
  shouldShowUserTrail,
  type TrailVisibility,
} from '../../lib/events-map-filters';
import { type MapTrailOverlay, useMapPolylines } from './use-map-polylines';
import { DisplayLiveEvent } from '../../lib/group-live-events';
import {
  iconByEventType,
  stationMarkerIcon,
  stationMarkerTitle,
  stationTrailColor,
  type LiveMapStation,
} from '../../lib/station-map-icons';
import { statusLabel, triggerOriginLabel, triggeredByLabel, urgencyClass } from '../../pages/admin/live-events-types';
import { googleMapsLoaderOptions } from '../../lib/google-maps-loader';
import { uiGlyph } from '../../lib/ui-glyphs';
import {
  DEFAULT_MAP_POI_FLAGS,
  googleMapPoiStyles,
  type MapPoiFlags,
} from '../../lib/google-map-poi-styles';

export type { LiveMapStation } from '../../lib/station-map-icons';

type EventsLiveMapProps = {
  apiKey?: string;
  events: DisplayLiveEvent[];
  stations?: LiveMapStation[];
  selectedEventId: string | null;
  hoveredEventId: string | null;
  onSelectEvent: (eventId: string) => void;
  onHoverEvent: (eventId: string | null) => void;
  /** Mapa dominante em tablet/mobile — gestos nao passam para a pagina. */
  greedyGestures?: boolean;
  enableHover?: boolean;
  trailVisibility?: TrailVisibility;
  mapPoiFlags?: MapPoiFlags;
};

const DEFAULT_CENTER = { lat: -20.5386, lng: -47.4008 };
const SINGLE_EVENT_ZOOM = 14;
const MULTI_EVENT_PADDING = 76;
const GoogleMapCompat = GoogleMap as unknown as React.ComponentType<any>;
const InfoWindowCompat = InfoWindow as unknown as React.ComponentType<any>;
const MarkerCompat = MarkerF as unknown as React.ComponentType<any>;

function hasCoordinates(latitude: unknown, longitude: unknown) {
  return Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude));
}

function hasEventCoordinates(event: DisplayLiveEvent) {
  return hasCoordinates(event.latitude, event.longitude);
}

function stationOverlayPaths(station: LiveMapStation) {
  if (station.paths && station.paths.length > 0) {
    return station.paths.map((segment) => toGoogleMapsPath(segment)).filter((path) => path.length >= 2);
  }
  if (station.path && station.path.length >= 2) {
    return [toGoogleMapsPath(station.path)];
  }
  const fallback = toGoogleMapsPath(station.positionTrail);
  return fallback.length >= 2 ? [fallback] : [];
}

export function EventsLiveMap({
  apiKey,
  events,
  stations = [],
  selectedEventId,
  hoveredEventId,
  onSelectEvent,
  onHoverEvent,
  greedyGestures = false,
  enableHover = true,
  trailVisibility = { healthStations: true, panicStations: true, users: true },
  mapPoiFlags = DEFAULT_MAP_POI_FLAGS,
}: EventsLiveMapProps) {
  const { isLoaded, loadError } = useJsApiLoader(googleMapsLoaderOptions(apiKey ?? ''));
  const [authFailure, setAuthFailure] = useState(() => hasGoogleMapsAuthFailure());

  useEffect(() => {
    const onAuthFailure = () => setAuthFailure(true);
    window.addEventListener(GM_AUTH_FAILURE_EVENT, onAuthFailure);
    return () => window.removeEventListener(GM_AUTH_FAILURE_EVENT, onAuthFailure);
  }, []);

  const mapRef = useRef<google.maps.Map | null>(null);
  const [mapInstance, setMapInstance] = useState<google.maps.Map | null>(null);
  const fittedOnce = useRef(false);
  const userMoved = useRef(false);
  const lastSelectedId = useRef<string | null>(null);

  const mappableEvents = events.filter(hasEventCoordinates);
  const mappableStations = stations.filter((station) =>
    hasCoordinates(station.latitude, station.longitude),
  );
  const selectedEvent = mappableEvents.find((ev) => ev.id === selectedEventId) ?? null;
  const hoveredEvent = mappableEvents.find((ev) => ev.id === hoveredEventId) ?? null;
  const infoEvent = selectedEvent ?? hoveredEvent;

  const mapStyles = useMemo(() => googleMapPoiStyles(mapPoiFlags), [mapPoiFlags]);

  const trailOverlays = useMemo(() => {
    const overlays: MapTrailOverlay[] = [];

    for (const event of mappableEvents) {
      if (!shouldShowUserTrail(event.eventType, trailVisibility)) continue;
      const path = toGoogleMapsPath(event.locationTrail);
      const style = userAlertTrailStyle(event);
      overlays.push({
        id: `event-${event.id}`,
        path,
        ...style,
      });
    }

    for (const station of mappableStations) {
      if (!shouldShowStationTrail(station, trailVisibility)) continue;
      const segments = stationOverlayPaths(station);
      segments.forEach((path, index) => {
        overlays.push({
          id: `station-${station.id}-${index}`,
          path,
          strokeColor: stationTrailColor(station),
          strokeOpacity: 0.85,
          strokeWeight: 3,
          dashed: false,
          zIndex: 1,
        });
      });
    }

    return overlays;
  }, [mappableEvents, mappableStations, trailVisibility]);

  useMapPolylines(mapInstance, trailOverlays);

  const fitIfNeeded = (map: google.maps.Map) => {
    if (fittedOnce.current || userMoved.current) return;
    const totalPoints = mappableEvents.length + mappableStations.length;
    if (totalPoints === 0) return;

    if (mappableEvents.length === 1 && mappableStations.length === 0) {
      const onlyEvent = mappableEvents[0];
      map.panTo({ lat: onlyEvent.latitude as number, lng: onlyEvent.longitude as number });
      map.setZoom(SINGLE_EVENT_ZOOM);
      fittedOnce.current = true;
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    mappableEvents.forEach((ev) => {
      bounds.extend({ lat: ev.latitude as number, lng: ev.longitude as number });
    });
    mappableStations.forEach((station) => {
      bounds.extend({ lat: station.latitude, lng: station.longitude });
    });
    fittedOnce.current = true;
    map.fitBounds(bounds, MULTI_EVENT_PADDING);
  };

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    fitIfNeeded(map);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- fitBounds so uma vez; GPS nao recentra
  }, [mappableEvents.length, mappableStations.length]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedEventId) {
      lastSelectedId.current = selectedEventId;
      return;
    }
    if (lastSelectedId.current === selectedEventId) return;
    lastSelectedId.current = selectedEventId;
    const ev = mappableEvents.find((e) => e.id === selectedEventId);
    if (!ev) return;
    userMoved.current = true;
    map.panTo({ lat: Number(ev.latitude), lng: Number(ev.longitude) });
    if ((map.getZoom() ?? 0) < SINGLE_EVENT_ZOOM) {
      map.setZoom(SINGLE_EVENT_ZOOM);
    }
  }, [selectedEventId, mappableEvents]);

  if (!apiKey) {
    return (
      <div className="events-map-fallback">
        <h3>Mapa indisponivel</h3>
        <p>Defina <code>VITE_GOOGLE_MAPS_API_KEY</code> para habilitar o mapa ao vivo.</p>
      </div>
    );
  }

  if (authFailure) {
    return (
      <div className="events-map-fallback">
        <h3>Google Maps recusou a chave de API</h3>
        <p>
          A Browser Key do projeto <strong>vitaguard-franca</strong> precisa permitir{' '}
          <strong>Maps JavaScript API</strong> e o referrer{' '}
          <code>https://panico.franca.sp.gov.br/*</code>.
        </p>
        <p className="small">
          Erro tipico: <code>ApiTargetBlockedMapError</code> — a chave permite so APIs Firebase e bloqueia{' '}
          <strong>Maps JavaScript API</strong>. Adicione essa API nas restricoes da Browser Key (ou crie chave
          dedicada para o mapa web). Veja{' '}
          <code>docs/05_progresso/infra/GCP_VITAGUARD_FRANCA_CHAVES.md</code>.
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="events-map-fallback">
        <h3>Falha ao carregar Google Maps</h3>
        <p>Verifique API key e restricoes de dominio no provedor.</p>
      </div>
    );
  }

  if (!isLoaded) {
    return <div className="events-map-loading">Carregando mapa...</div>;
  }

  return (
    <div className="elemento" data-maint-id="cmapa1" style={{ height: '100%', position: 'relative' }}>
      <span className="maint-tag">cmapa1</span>
    <GoogleMapCompat
      mapContainerClassName="events-map-canvas"
      center={DEFAULT_CENTER}
      zoom={13}
      onLoad={(map: google.maps.Map) => {
        mapRef.current = map;
        map.addListener('dragstart', () => {
          userMoved.current = true;
        });
        setMapInstance(map);
        fitIfNeeded(map);
      }}
      onUnmount={() => {
        mapRef.current = null;
        setMapInstance(null);
      }}
      options={{
        disableDefaultUI: true,
        zoomControl: true,
        clickableIcons: false,
        fullscreenControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        gestureHandling: greedyGestures ? 'greedy' : 'auto',
        styles: mapStyles,
      }}
    >
      {mappableStations.map((station) => (
        <MarkerCompat
          key={`station-${station.id}`}
          position={{ lat: Number(station.latitude), lng: Number(station.longitude) }}
          zIndex={500}
          icon={stationMarkerIcon(station)}
          title={stationMarkerTitle(station)}
        />
      ))}

      {mappableEvents.map((event) => {
        const isSelected = event.id === selectedEventId;
        const isHovered = event.id === hoveredEventId;
        const urgency = urgencyClass(event.createdAt, event.status);

        return (
          <MarkerCompat
            key={event.id}
            position={{ lat: event.latitude as number, lng: event.longitude as number }}
            icon={iconByEventType(event.eventType)}
            opacity={event.status === 'RESOLVED' ? 0.55 : 1}
            zIndex={isSelected ? 1000 : isHovered ? 900 : 1}
            onClick={() => onSelectEvent(event.id)}
            onMouseOver={enableHover ? () => onHoverEvent(event.id) : undefined}
            onMouseOut={enableHover ? () => onHoverEvent(null) : undefined}
            animation={isSelected ? ((window as any).google?.maps?.Animation?.BOUNCE as any) : undefined}
            title={`${event.eventType} - ${new Date(event.createdAt).toLocaleTimeString('pt-BR')}`}
            label={{
              text:
                event.occurrenceCount > 1
                  ? String(event.occurrenceCount)
                  : urgency === 'urgency-high'
                    ? uiGlyph('urgencyHigh')
                    : urgency === 'urgency-medium'
                      ? uiGlyph('urgencyMed')
                      : '',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '12px',
            }}
          />
        );
      })}

      {infoEvent && hasEventCoordinates(infoEvent) && (
        <InfoWindowCompat
          position={{
            lat: infoEvent.latitude as number,
            lng: infoEvent.longitude as number,
          }}
          onCloseClick={() => onSelectEvent('')}
        >
          <div className="map-info-window">
            <div className="map-info-window-header">
              <strong>{infoEvent.eventType === 'PANIC' ? 'Alerta de Pânico' : 'Alerta de Saúde'}</strong>
              <span className={`badge ${statusLabel(infoEvent.status).cls}`}>
                {statusLabel(infoEvent.status).label}
              </span>
              {infoEvent.occurrenceCount > 1 && (
                <span className="badge badge-pending">{infoEvent.occurrenceCount} ocorrencias</span>
              )}
            </div>
            <div className="map-info-window-row">
              <span className="map-info-window-label">Trilha</span>
              <span>
                {(infoEvent.locationTrail?.length ?? 0) >= 2
                  ? `${infoEvent.locationTrail?.length ?? 0} pontos GPS`
                  : 'Aguardando deslocamento'}
                {infoEvent.occurrenceCount > 1 ? ` · ${infoEvent.occurrenceCount} atualizacoes` : ''}
              </span>
            </div>
            {countSuspectPoints(infoEvent.locationTrail) > 0 && (
              <div className="map-info-window-row">
                <span className="map-info-window-label">GPS</span>
                <span className="map-info-window-warn">
                  {countSuspectPoints(infoEvent.locationTrail)} ponto(s) suspeito(s) (salto acima de 200 km/h),
                  fora da linha
                </span>
              </div>
            )}
            <div className="map-info-window-row">
              <span className="map-info-window-label">Hora</span>
              <span>{new Date(infoEvent.createdAt).toLocaleTimeString('pt-BR')}</span>
            </div>
            <div className="map-info-window-row">
              <span className="map-info-window-label">Local</span>
              <span>
                {infoEvent.addressCity
                  ? `${infoEvent.addressCity}/${infoEvent.addressState ?? ''}`
                  : `${Number(infoEvent.latitude).toFixed(4)}, ${Number(infoEvent.longitude).toFixed(4)}`}
              </span>
            </div>
            {triggeredByLabel(infoEvent) && (
              <div className="map-info-window-row">
                <span className="map-info-window-label">Acionado por</span>
                <span>{triggeredByLabel(infoEvent)}</span>
              </div>
            )}
            {triggerOriginLabel(infoEvent) && (
              <div className="map-info-window-row">
                <span className="map-info-window-label">Origem</span>
                <span>{triggerOriginLabel(infoEvent)}</span>
              </div>
            )}
          </div>
        </InfoWindowCompat>
      )}
    </GoogleMapCompat>
    </div>
  );
}
