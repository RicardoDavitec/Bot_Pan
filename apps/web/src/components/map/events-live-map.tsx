import { GoogleMap, InfoWindow, MarkerF, PolylineF, useJsApiLoader } from '@react-google-maps/api';
import { useEffect, useMemo, useRef } from 'react';
import panicIcon from '../../assets/icons/panic-marker.svg';
import healthIcon from '../../assets/icons/health-marker.svg';
import stationHealthMobileIcon from '../../assets/icons/station-health-mobile.png';
import stationPanicMobileIcon from '../../assets/icons/station-panic-mobile.png';
import { normalizeLocationTrail } from '../../lib/location-trail';
import { DisplayLiveEvent } from '../../lib/group-live-events';
import { urgencyClass } from '../../pages/admin/live-events-types';

export type LiveMapStation = {
  id: string;
  name: string;
  kind: 'FIXED' | 'MOBILE';
  service: 'PANIC' | 'HEALTH';
  latitude: number;
  longitude: number;
  contactName?: string | null;
  scheduleNotes?: string | null;
  lastPositionAt?: string | null;
  positionTrail?: { latitude: number; longitude: number }[];
};

type EventsLiveMapProps = {
  apiKey?: string;
  events: DisplayLiveEvent[];
  stations?: LiveMapStation[];
  selectedEventId: string | null;
  hoveredEventId: string | null;
  onSelectEvent: (eventId: string) => void;
  onHoverEvent: (eventId: string | null) => void;
};

const DEFAULT_CENTER = { lat: -14.235, lng: -51.9253 };
const SINGLE_EVENT_ZOOM = 14;
const MULTI_EVENT_PADDING = 76;
const GoogleMapCompat = GoogleMap as unknown as React.ComponentType<any>;
const InfoWindowCompat = InfoWindow as unknown as React.ComponentType<any>;
const MarkerCompat = MarkerF as unknown as React.ComponentType<any>;
const PolylineCompat = PolylineF as unknown as React.ComponentType<any>;

function hasCoordinates(event: DisplayLiveEvent) {
  return Number.isFinite(event.latitude) && Number.isFinite(event.longitude);
}

function iconByType(eventType: string) {
  return eventType === 'HEALTH' ? healthIcon : panicIcon;
}

function stationTrailColor(station: LiveMapStation) {
  if (station.service === 'HEALTH') return '#f59e0b';
  return '#1e40af';
}

function stationMarkerIcon(station: LiveMapStation): google.maps.Icon | google.maps.Symbol {
  if (station.kind === 'MOBILE') {
    return {
      url: station.service === 'HEALTH' ? stationHealthMobileIcon : stationPanicMobileIcon,
      scaledSize: new google.maps.Size(44, 44),
      anchor: new google.maps.Point(22, 22),
    };
  }

  return {
    path: google.maps.SymbolPath.CIRCLE,
    fillColor: station.service === 'HEALTH' ? '#0c4a6e' : '#1e3a8a',
    fillOpacity: 1,
    strokeColor: '#ffffff',
    strokeWeight: 2,
    scale: 8,
  };
}

function stationMarkerTitle(station: LiveMapStation) {
  const mobility = station.kind === 'MOBILE' ? 'movel' : 'fixa';
  const service = station.service === 'HEALTH' ? 'saude' : 'panico';
  return `Estacao ${mobility} de ${service}: ${station.name}`;
}

function getTrailPath(event: DisplayLiveEvent) {
  return normalizeLocationTrail(event.locationTrail).map((point) => ({
    lat: point.latitude,
    lng: point.longitude,
  }));
}

export function EventsLiveMap({
  apiKey,
  events,
  stations = [],
  selectedEventId,
  hoveredEventId,
  onSelectEvent,
  onHoverEvent,
}: EventsLiveMapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'events-live-map-loader',
    googleMapsApiKey: apiKey ?? '',
  });

  const mapRef = useRef<google.maps.Map | null>(null);
  const lastBoundsSignature = useRef<string>('');

  const mappableEvents = events.filter(hasCoordinates);
  const mappableStations = stations.filter(
    (station) => Number.isFinite(station.latitude) && Number.isFinite(station.longitude),
  );
  const selectedEvent = mappableEvents.find((ev) => ev.id === selectedEventId) ?? null;
  const hoveredEvent = mappableEvents.find((ev) => ev.id === hoveredEventId) ?? null;
  const infoEvent = selectedEvent ?? hoveredEvent;

  const boundsSignature = useMemo(() => {
    const eventPart = mappableEvents
      .map((ev) => `${ev.id}:${ev.latitude}:${ev.longitude}:${ev.status}`)
      .join('|');
    const stationPart = mappableStations
      .map((station) => `${station.id}:${station.latitude}:${station.longitude}:${station.kind}:${station.service}`)
      .join('|');
    return `${eventPart}::${stationPart}`;
  }, [mappableEvents, mappableStations]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (selectedEvent && hasCoordinates(selectedEvent)) {
      map.panTo({ lat: selectedEvent.latitude as number, lng: selectedEvent.longitude as number });
      if ((map.getZoom() ?? 0) < SINGLE_EVENT_ZOOM) {
        map.setZoom(SINGLE_EVENT_ZOOM);
      }
      return;
    }

    const totalPoints = mappableEvents.length + mappableStations.length;
    if (totalPoints === 0) return;

    if (mappableEvents.length === 1 && mappableStations.length === 0) {
      const onlyEvent = mappableEvents[0];
      map.panTo({ lat: onlyEvent.latitude as number, lng: onlyEvent.longitude as number });
      map.setZoom(SINGLE_EVENT_ZOOM);
      return;
    }

    if (lastBoundsSignature.current === boundsSignature) {
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    mappableEvents.forEach((ev) => {
      bounds.extend({ lat: ev.latitude as number, lng: ev.longitude as number });
    });
    mappableStations.forEach((station) => {
      bounds.extend({ lat: station.latitude, lng: station.longitude });
    });
    map.fitBounds(bounds, MULTI_EVENT_PADDING);
    lastBoundsSignature.current = boundsSignature;
  }, [boundsSignature, mappableEvents, mappableStations, selectedEvent]);

  if (!apiKey) {
    return (
      <div className="events-map-fallback">
        <h3>Mapa indisponivel</h3>
        <p>Defina <code>VITE_GOOGLE_MAPS_API_KEY</code> para habilitar o mapa ao vivo.</p>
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
    <GoogleMapCompat
      mapContainerClassName="events-map-canvas"
      center={DEFAULT_CENTER}
      zoom={4}
      onLoad={(map: google.maps.Map) => {
        mapRef.current = map;
      }}
      onUnmount={() => {
        mapRef.current = null;
      }}
      options={{
        disableDefaultUI: true,
        zoomControl: true,
        clickableIcons: false,
        fullscreenControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        styles: [
          { featureType: 'poi', stylers: [{ visibility: 'off' }] },
          { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
          { featureType: 'poi.medical', stylers: [{ visibility: 'off' }] },
          { featureType: 'transit', stylers: [{ visibility: 'off' }] },
        ],
      }}
    >
      {mappableEvents.map((event) => {
        const path = getTrailPath(event);
        if (path.length < 2) return null;

        return (
          <PolylineCompat
            key={`${event.id}-trail`}
            path={path}
            options={{
              strokeColor: event.eventType === 'HEALTH' ? '#f59e0b' : '#ef4444',
              strokeOpacity: 0.9,
              strokeWeight: 3,
              geodesic: true,
              zIndex: 2,
            }}
          />
        );
      })}

      {mappableStations.map((station) => {
        const trail = (station.positionTrail ?? []).map((point) => ({
          lat: point.latitude,
          lng: point.longitude,
        }));
        if (trail.length < 2) return null;

        return (
          <PolylineCompat
            key={`${station.id}-trail`}
            path={trail}
            options={{
              strokeColor: stationTrailColor(station),
              strokeOpacity: 0.85,
              strokeWeight: 3,
              geodesic: true,
              zIndex: 1,
            }}
          />
        );
      })}

      {mappableStations.map((station) => (
        <MarkerCompat
          key={`station-${station.id}`}
          position={{ lat: station.latitude, lng: station.longitude }}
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
            icon={iconByType(event.eventType)}
            opacity={event.status === 'RESOLVED' ? 0.55 : 1}
            zIndex={isSelected ? 1000 : isHovered ? 900 : 1}
            onClick={() => onSelectEvent(event.id)}
            onMouseOver={() => onHoverEvent(event.id)}
            onMouseOut={() => onHoverEvent(null)}
            animation={isSelected ? ((window as any).google?.maps?.Animation?.BOUNCE as any) : undefined}
            title={`${event.eventType} - ${new Date(event.createdAt).toLocaleTimeString('pt-BR')}`}
            label={{
              text:
                event.occurrenceCount > 1
                  ? String(event.occurrenceCount)
                  : urgency === 'urgency-high'
                    ? '!'
                    : urgency === 'urgency-medium'
                      ? '•'
                      : '',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '12px',
            }}
          />
        );
      })}

      {infoEvent && hasCoordinates(infoEvent) && (
        <InfoWindowCompat
          position={{
            lat: infoEvent.latitude as number,
            lng: infoEvent.longitude as number,
          }}
          onCloseClick={() => onSelectEvent('')}
        >
          <div className="map-info-window">
            <div className="map-info-window-header">
              <strong>{infoEvent.eventType === 'PANIC' ? 'Alerta de Panico' : 'Alerta de Saude'}</strong>
              <span className={`badge ${infoEvent.eventType === 'PANIC' ? 'badge-error' : 'badge-pending'}`}>
                {infoEvent.status}
              </span>
              {infoEvent.occurrenceCount > 1 && (
                <span className="badge badge-pending">{infoEvent.occurrenceCount} ocorrencias</span>
              )}
            </div>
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
          </div>
        </InfoWindowCompat>
      )}
    </GoogleMapCompat>
  );
}
