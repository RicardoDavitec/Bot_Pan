import { deviceEndpoint, deviceGatewayUrl, probeDeviceGateway, sendDeviceSms } from './sms-device-gateway';

describe('sms-device-gateway', () => {
  it('aceita http(s) e recusa usuario na URL e metadata', () => {
    expect(deviceGatewayUrl('http://10.1.1.8:8080/')?.origin).toBe('http://10.1.1.8:8080');
    expect(deviceGatewayUrl('https://sms.exemplo.local/base')).not.toBeNull();
    expect(deviceGatewayUrl('ftp://10.1.1.8')).toBeNull();
    expect(deviceGatewayUrl('http://user:pass@10.1.1.8:8080')).toBeNull();
    expect(deviceGatewayUrl('http://169.254.169.254/latest')).toBeNull();
    expect(deviceGatewayUrl('nao-e-url')).toBeNull();
  });

  it('monta /message e /health sem duplicar', () => {
    const base = deviceGatewayUrl('http://10.1.1.8:8080')!;
    expect(deviceEndpoint(base, 'message')).toBe('http://10.1.1.8:8080/message');
    expect(deviceEndpoint(base, 'health')).toBe('http://10.1.1.8:8080/health');
    expect(deviceEndpoint(base, 'devices')).toBe('http://10.1.1.8:8080/devices');
    const already = deviceGatewayUrl('http://10.1.1.8:8080/message')!;
    expect(deviceEndpoint(already, 'message')).toBe('http://10.1.1.8:8080/message');
  });

  it('envia o texto para o chip e le o id', async () => {
    const fetchImpl = jest.fn().mockResolvedValue({
      ok: true,
      status: 202,
      json: async () => ({ id: 'abc' }),
    });
    const result = await sendDeviceSms(
      {
        baseUrl: 'http://10.1.1.8:8080',
        username: 'algar',
        password: 'segredo',
        toE164: '+5516999990000',
        text: 'ola',
        simNumber: 1,
      },
      fetchImpl,
    );
    expect(result).toEqual({ ok: true, id: 'abc' });
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('http://10.1.1.8:8080/message');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      textMessage: { text: 'ola' },
      phoneNumbers: ['+5516999990000'],
      simNumber: 1,
    });
    expect(init.headers.Authorization).toMatch(/^Basic /);
  });

  it('probe confere a senha em /devices', async () => {
    const denied = jest.fn().mockResolvedValue({ ok: false, status: 401 });
    await expect(probeDeviceGateway({ baseUrl: 'http://10.1.1.8:8080', username: 'a', password: 'b' }, denied)).resolves.toEqual({
      ok: false,
      error: 'sms_device_http_401',
      httpStatus: 401,
    });
    expect(denied.mock.calls[0][0]).toBe('http://10.1.1.8:8080/devices');
    const missing = jest.fn().mockResolvedValue({ ok: false, status: 404 });
    await expect(probeDeviceGateway({ baseUrl: 'http://10.1.1.8:8080', username: '', password: '' }, missing)).resolves.toEqual({
      ok: false,
      error: 'sms_device_health_not_found',
      httpStatus: 404,
    });
  });
});
