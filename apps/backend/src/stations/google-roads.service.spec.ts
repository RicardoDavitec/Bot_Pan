import { ConfigService } from '@nestjs/config';
import { GoogleRoadsService } from './google-roads.service';

describe('GoogleRoadsService', () => {
  const points = [
    { latitude: -20.538, longitude: -47.401 },
    { latitude: -20.539, longitude: -47.402 },
  ];

  function service(env: Record<string, string | undefined>) {
    return new GoogleRoadsService({
      get: (name: string) => env[name],
    } as ConfigService);
  }

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('nao chama Roads sem GOOGLE_ROADS_API_ENABLED=true', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const roads = service({ GOOGLE_MAPS_API_KEY: 'AIza-test' });
    const result = await roads.snapToRoads(points);
    expect(result).toEqual(points);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('nao chama Roads se a flag e true mas nao ha chave', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const roads = service({ GOOGLE_ROADS_API_ENABLED: 'true' });
    await roads.snapToRoads(points);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
