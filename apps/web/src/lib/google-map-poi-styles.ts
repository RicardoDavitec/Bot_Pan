/** Estilos de POI do Maps JS (gratis). Sem Places API. */

export type MapPoiFlags = {
  business: boolean;
  government: boolean;
  medical: boolean;
  school: boolean;
  park: boolean;
  transit: boolean;
};

export const DEFAULT_MAP_POI_FLAGS: MapPoiFlags = {
  business: true,
  government: true,
  medical: true,
  school: true,
  park: true,
  transit: true,
};

const POI_FEATURE: Record<keyof MapPoiFlags, string> = {
  business: 'poi.business',
  government: 'poi.government',
  medical: 'poi.medical',
  school: 'poi.school',
  park: 'poi.park',
  transit: 'transit',
};

export function googleMapPoiStyles(flags: MapPoiFlags): google.maps.MapTypeStyle[] {
  const styles: google.maps.MapTypeStyle[] = [];
  (Object.keys(POI_FEATURE) as Array<keyof MapPoiFlags>).forEach((key) => {
    if (flags[key]) return;
    styles.push({
      featureType: POI_FEATURE[key],
      elementType: 'all',
      stylers: [{ visibility: 'off' }],
    });
  });
  return styles;
}

export function mapPoiFlagsFromSettings(settings: {
  mapsPoiBusiness?: boolean;
  mapsPoiGovernment?: boolean;
  mapsPoiMedical?: boolean;
  mapsPoiSchool?: boolean;
  mapsPoiPark?: boolean;
  mapsPoiTransit?: boolean;
} | null | undefined): MapPoiFlags {
  return {
    business: settings?.mapsPoiBusiness !== false,
    government: settings?.mapsPoiGovernment !== false,
    medical: settings?.mapsPoiMedical !== false,
    school: settings?.mapsPoiSchool !== false,
    park: settings?.mapsPoiPark !== false,
    transit: settings?.mapsPoiTransit !== false,
  };
}
