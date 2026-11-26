import { audioDurationsFromSettings, clampAudioDurationS, defaultAudioDurationS } from './panic.config';

describe('duração do áudio (F1.S1.P18)', () => {
  const env = {
    panic: process.env.PANIC_AUDIO_DURATION_S,
    health: process.env.HEALTH_AUDIO_DURATION_S,
  };

  beforeEach(() => {
    delete process.env.PANIC_AUDIO_DURATION_S;
    delete process.env.HEALTH_AUDIO_DURATION_S;
  });

  afterAll(() => {
    if (env.panic === undefined) delete process.env.PANIC_AUDIO_DURATION_S;
    else process.env.PANIC_AUDIO_DURATION_S = env.panic;
    if (env.health === undefined) delete process.env.HEALTH_AUDIO_DURATION_S;
    else process.env.HEALTH_AUDIO_DURATION_S = env.health;
  });

  it('padrão 30 s no pânico e 45 s na saúde', () => {
    expect(defaultAudioDurationS('PANIC')).toBe(30);
    expect(defaultAudioDurationS('HEALTH')).toBe(45);
    expect(audioDurationsFromSettings(null)).toEqual({ panicS: 30, healthS: 45 });
  });

  it('usa o valor do painel e limita entre 5 e 180 s', () => {
    expect(defaultAudioDurationS('HEALTH', { healthAudioDurationS: 90 })).toBe(90);
    expect(clampAudioDurationS(9999, 30)).toBe(180);
    expect(clampAudioDurationS(1, 30)).toBe(5);
    expect(defaultAudioDurationS('PANIC', { panicAudioDurationS: 1 })).toBe(5);
  });
});
