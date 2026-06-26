/** ID unico — @react-google-maps/api exige mesmas opcoes em toda a SPA. */
export const GOOGLE_MAPS_LOADER_ID = 'bot-pan-google-maps-loader';

export function googleMapsLoaderOptions(apiKey: string) {
  return {
    id: GOOGLE_MAPS_LOADER_ID,
    googleMapsApiKey: apiKey,
  };
}
