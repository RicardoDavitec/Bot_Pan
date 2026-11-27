import { GoogleMap, MarkerF, useJsApiLoader } from '@react-google-maps/api';
import { useEffect, useRef } from 'react';
import { useBreakpoint } from '../../hooks/use-breakpoint';
import { googleMapsLoaderOptions } from '../../lib/google-maps-loader';

type StationMapPickerProps = {
  apiKey?: string;
  latitude: number | null;
  longitude: number | null;
  onChange: (coords: { latitude: number; longitude: number }) => void;
  height?: number;
};

const DEFAULT_CENTER = { lat: -20.5386, lng: -47.4008 };
const GoogleMapCompat = GoogleMap as unknown as React.ComponentType<any>;
const MarkerCompat = MarkerF as unknown as React.ComponentType<any>;

export function StationMapPicker({
  apiKey,
  latitude,
  longitude,
  onChange,
  height,
}: StationMapPickerProps) {
  const { isLoaded, loadError } = useJsApiLoader(googleMapsLoaderOptions(apiKey ?? ''));
  const mapRef = useRef<google.maps.Map | null>(null);
  const breakpoint = useBreakpoint();
  const greedyGestures = breakpoint !== 'desktop';

  const hasCoords = Number.isFinite(latitude) && Number.isFinite(longitude);
  const center = hasCoords
    ? { lat: latitude as number, lng: longitude as number }
    : DEFAULT_CENTER;

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !hasCoords) return;
    map.panTo({ lat: latitude as number, lng: longitude as number });
  }, [hasCoords, latitude, longitude]);

  if (!apiKey) {
    return (
      <div className="station-map-picker-fallback">
        Defina <code>VITE_GOOGLE_MAPS_API_KEY</code> para selecionar no mapa.
      </div>
    );
  }

  if (loadError) {
    return <div className="station-map-picker-fallback">Falha ao carregar Google Maps.</div>;
  }

  if (!isLoaded) {
    return <div className="station-map-picker-fallback">Carregando mapa...</div>;
  }

  return (
    <div className="station-map-picker elemento" data-maint-id="cpick1" style={height != null ? { height } : undefined}>
      <span className="maint-tag">cpick1</span>
      <GoogleMapCompat
        mapContainerClassName="station-map-picker-canvas"
        center={center}
        zoom={hasCoords ? 15 : 12}
        onLoad={(map: google.maps.Map) => {
          mapRef.current = map;
        }}
        onUnmount={() => {
          mapRef.current = null;
        }}
        onClick={(event: google.maps.MapMouseEvent) => {
          const lat = event.latLng?.lat();
          const lng = event.latLng?.lng();
          if (lat == null || lng == null) return;
          onChange({ latitude: lat, longitude: lng });
        }}
        options={{
          disableDefaultUI: true,
          zoomControl: true,
          clickableIcons: false,
          streetViewControl: false,
          mapTypeControl: false,
          gestureHandling: greedyGestures ? 'greedy' : 'auto',
        }}
      >
        {hasCoords && (
          <MarkerCompat
            position={{ lat: latitude as number, lng: longitude as number }}
            draggable
            onDragEnd={(event: google.maps.MapMouseEvent) => {
              const lat = event.latLng?.lat();
              const lng = event.latLng?.lng();
              if (lat == null || lng == null) return;
              onChange({ latitude: lat, longitude: lng });
            }}
          />
        )}
      </GoogleMapCompat>
      <p className="station-map-picker-hint">Clique no mapa ou arraste o marcador para definir a posicao.</p>
    </div>
  );
}
