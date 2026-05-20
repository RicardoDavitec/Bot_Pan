import { GoogleMap, InfoWindow, MarkerF, useJsApiLoader } from '@react-google-maps/api';
import panicIcon from '../../assets/icons/panic-marker.svg';
import healthIcon from '../../assets/icons/health-marker.svg';
import { LiveEvent, urgencyClass } from '../../pages/admin/live-events-types';

type EventsLiveMapProps = {
  apiKey?: string;
  events: LiveEvent[];
  selectedEventId: string | null;
  hoveredEventId: string | null;
  onSelectEvent: (eventId: string) => void;
};

const DEFAULT_CENTER = { lat: -14.235, lng: -51.9253 };

function hasCoordinates(event: LiveEvent) {
  return Number.isFinite(event.latitude) && Number.isFinite(event.longitude);
}

function iconByType(eventType: string) {
  return eventType === 'HEALTH' ? healthIcon : panicIcon;
}

export function EventsLiveMap({
  apiKey,
  events,
  selectedEventId,
  hoveredEventId,
  onSelectEvent,
}: EventsLiveMapProps) {
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'events-live-map-loader',
    googleMapsApiKey: apiKey ?? '',
  });

  const mappableEvents = events.filter(hasCoordinates);
  const selectedEvent = mappableEvents.find((ev) => ev.id === selectedEventId) ?? null;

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
    <GoogleMap
      mapContainerClassName="events-map-canvas"
      center={selectedEvent && hasCoordinates(selectedEvent)
        ? { lat: selectedEvent.latitude as number, lng: selectedEvent.longitude as number }
        : DEFAULT_CENTER}
      zoom={selectedEvent ? 14 : 4}
      options={{
        disableDefaultUI: true,
        zoomControl: true,
        clickableIcons: false,
        fullscreenControl: true,
        streetViewControl: false,
        mapTypeControl: false,
      }}
    >
      {mappableEvents.map((event) => {
        const isSelected = event.id === selectedEventId;
        const isHovered = event.id === hoveredEventId;
        const urgency = urgencyClass(event.createdAt, event.status);

        return (
          <MarkerF
            key={event.id}
            position={{ lat: event.latitude as number, lng: event.longitude as number }}
            icon={iconByType(event.eventType)}
            opacity={event.status === 'RESOLVED' ? 0.55 : 1}
            zIndex={isSelected ? 1000 : isHovered ? 900 : 1}
            onClick={() => onSelectEvent(event.id)}
            animation={isSelected ? ((window as any).google?.maps?.Animation?.BOUNCE as any) : undefined}
            title={`${event.eventType} - ${new Date(event.createdAt).toLocaleTimeString('pt-BR')}`}
            label={{
              text: urgency === 'urgency-high' ? '!' : urgency === 'urgency-medium' ? '•' : '',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '12px',
            }}
          />
        );
      })}

      {selectedEvent && hasCoordinates(selectedEvent) && (
        <InfoWindow
          position={{ lat: selectedEvent.latitude as number, lng: selectedEvent.longitude as number }}
          onCloseClick={() => onSelectEvent('')}
        >
          <div className="map-info-window">
            <strong>{selectedEvent.eventType === 'PANIC' ? 'Alerta de Panico' : 'Alerta de Saude'}</strong>
            <div>Status: {selectedEvent.status}</div>
            <div>Hora: {new Date(selectedEvent.createdAt).toLocaleTimeString('pt-BR')}</div>
            <div>
              Local: {selectedEvent.addressCity ? `${selectedEvent.addressCity}/${selectedEvent.addressState ?? ''}` : 'Coordenadas'}
            </div>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
