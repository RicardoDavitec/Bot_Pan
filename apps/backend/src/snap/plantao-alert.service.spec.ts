import { Logger } from '@nestjs/common';
import { PlantaoAlertService } from './plantao-alert.service';

describe('PlantaoAlertService (R3.P4)', () => {
  it('alerta taxa raw_gps acima de 10 em 5 min', () => {
    const a = new PlantaoAlertService();
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    const t0 = 1_000_000;
    for (let i = 0; i < 11; i++) a.noteRawGps(t0 + i);
    expect(warn).toHaveBeenCalled();
    const line = String(warn.mock.calls[0][0]);
    expect(line).toContain('raw_gps_rate');
    expect(line).not.toMatch(/nome|telefone|placa|endereco|patient/i);
    warn.mockRestore();
  });

  it('alerta circuito aberto > 2 min', () => {
    const a = new PlantaoAlertService();
    const warn = jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    a.noteCircuitOpen(121_000, 2_000_000);
    expect(String(warn.mock.calls[0][0])).toContain('circuit_open');
    warn.mockRestore();
  });
});
