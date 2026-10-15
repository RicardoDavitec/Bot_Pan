import { ValidationPipe } from '@nestjs/common';
import { CreatePanicEventDto } from '../panic-events/dto/create-panic-event.dto';
import { AcknowledgeAlertDto } from '../panic-events/dto/acknowledge-alert.dto';
import { RegisterDto } from '../auth/dto/register.dto';
import { SERVICO, TIPO_EVENTO, termosAceitos, traduzirTermo } from './termos-ptbr';

const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
const body = (metatype: unknown, value: object) => pipe.transform(value, { type: 'body', metatype: metatype as never });
const POS = { latitude: -20.5, longitude: -47.4, accuracyM: 5 };

describe('RN-039 (S4.P7) — termos em portugues brasileiro', () => {
  it('traduz com ou sem acento, caixa, espaco e hifen', () => {
    expect(traduzirTermo(TIPO_EVENTO, 'Saúde')).toBe('HEALTH');
    expect(traduzirTermo(TIPO_EVENTO, 'emergência médica')).toBe('HEALTH');
    expect(traduzirTermo(TIPO_EVENTO, 'pânico')).toBe('PANIC');
    expect(traduzirTermo(SERVICO, 'pânico-e-saúde')).toBe('BOTH');
    expect(traduzirTermo(TIPO_EVENTO, 'outro')).toBeNull();
  });

  it('criacao de alerta aceita SAUDE, CAMUFLAGEM e MEDIO pelo ValidationPipe', async () => {
    const dto = await body(CreatePanicEventDto, { ...POS, eventType: 'saúde', triggerMode: 'Camuflagem', healthRiskProfile: 'médio' });
    expect(dto).toMatchObject({ eventType: 'HEALTH', triggerMode: 'CAMOUFLAGE', healthRiskProfile: 'MEDIUM' });
  });

  it('termos em ingles continuam aceitos (APK antigo)', async () => {
    const dto = await body(CreatePanicEventDto, { ...POS, eventType: 'PANIC', healthRiskProfile: 'HIGH' });
    expect(dto).toMatchObject({ eventType: 'PANIC', healthRiskProfile: 'HIGH' });
  });

  it('termo desconhecido e recusado com mensagem em portugues', async () => {
    await expect(body(CreatePanicEventDto, { ...POS, eventType: 'incendio' })).rejects.toMatchObject({
      response: { message: expect.arrayContaining([`eventType deve ser ${termosAceitos(TIPO_EVENTO)}`]) },
    });
    expect(termosAceitos(TIPO_EVENTO)).toBe('PANICO ou SAUDE');
  });

  it('resposta do contato e servico do cadastro em portugues', async () => {
    await expect(body(AcknowledgeAlertDto, { status: 'Estou indo' })).resolves.toMatchObject({ status: 'ACKNOWLEDGED' });
    await expect(body(AcknowledgeAlertDto, { status: 'não posso' })).resolves.toMatchObject({ status: 'REJECTED' });
    const reg = (await body(RegisterDto, { name: 'Ana', password: 'senhaSegura123', service: 'Ambos' }).catch((e) => e)) as {
      service?: string;
      response?: { message: string[] };
    };
    const msgs = reg.response?.message ?? [];
    expect(msgs.some((m) => m.startsWith('service'))).toBe(false);
  });
});
