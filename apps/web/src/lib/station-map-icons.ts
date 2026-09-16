import panicIcon from '../assets/icons/panic-marker.svg';
import healthIcon from '../assets/icons/health-marker.svg';
import stationHealthMobileIcon from '../assets/icons/station-health-mobile.png';
import stationPanicMobileIcon from '../assets/icons/station-panic-mobile.png';
import stationFixedHealthIcon from '../assets/icons/station-fixed-health.svg';
import stationFixedPanicIcon from '../assets/icons/station-fixed-panic.svg';
import stationFixedAdminIcon from '../assets/icons/station-fixed-admin.svg';
import stationMobileAdminIcon from '../assets/icons/station-mobile-admin.svg';

export type StationService = 'PANIC' | 'HEALTH' | 'ADMINISTRATIVE';
export type StationKind = 'FIXED' | 'MOBILE';
export type StationMobilityState =
  | 'IN_GARAGE'
  | 'OUTBOUND'
  | 'AT_OPERATIONAL_BASE'
  | 'ON_MISSION'
  | 'RETURNING';

export type LiveMapStation = {
  id: string;
  name: string;
  kind: StationKind;
  service: StationService;
  latitude: number;
  longitude: number;
  contactName?: string | null;
  scheduleNotes?: string | null;
  lastPositionAt?: string | null;
  mobilityState?: StationMobilityState | null;
  positionTrail?: { latitude: number; longitude: number; snapSource?: string }[];
  /** Geometria de rua ja persistida (flatten). Preferir sobre cordas entre pings. */
  path?: { latitude: number; longitude: number }[];
  /** Segmentos separados por gap temporal (evita cordas entre missoes). */
  paths?: { latitude: number; longitude: number }[][];
};

const STATION_ICON_SIZE = 44;

export function stationTrailColor(station: LiveMapStation) {
  if (station.service === 'HEALTH') return '#f59e0b';
  if (station.service === 'ADMINISTRATIVE') return '#64748b';
  return '#1e40af';
}

function stationServiceLabel(service: StationService) {
  if (service === 'HEALTH') return 'saude';
  if (service === 'ADMINISTRATIVE') return 'administrativo';
  return 'panico';
}

export function stationMarkerTitle(station: LiveMapStation) {
  const mobility = station.kind === 'MOBILE' ? 'movel' : 'fixa';
  return `Estacao ${mobility} de ${stationServiceLabel(station.service)}: ${station.name}`;
}

export function stationMarkerIcon(station: LiveMapStation): google.maps.Icon | google.maps.Symbol {
  const iconUrl = resolveStationIconUrl(station);
  if (iconUrl) {
    return {
      url: iconUrl,
      scaledSize: new google.maps.Size(STATION_ICON_SIZE, STATION_ICON_SIZE),
      anchor: new google.maps.Point(STATION_ICON_SIZE / 2, STATION_ICON_SIZE / 2),
    };
  }

  return {
    path: google.maps.SymbolPath.CIRCLE,
    fillColor: '#64748b',
    fillOpacity: 1,
    strokeColor: '#ffffff',
    strokeWeight: 2,
    scale: 8,
  };
}

function resolveStationIconUrl(station: LiveMapStation): string | undefined {
  if (station.kind === 'MOBILE') {
    if (station.service === 'HEALTH') return stationHealthMobileIcon;
    if (station.service === 'PANIC') return stationPanicMobileIcon;
    return stationMobileAdminIcon;
  }

  if (station.service === 'HEALTH') return stationFixedHealthIcon;
  if (station.service === 'PANIC') return stationFixedPanicIcon;
  return stationFixedAdminIcon;
}

export function iconByEventType(eventType: string) {
  return eventType === 'HEALTH' ? healthIcon : panicIcon;
}
