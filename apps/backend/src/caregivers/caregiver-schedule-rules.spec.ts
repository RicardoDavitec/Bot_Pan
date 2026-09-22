import { assertCaregiverScheduleRules } from './caregiver-schedule-rules';

describe('assertCaregiverScheduleRules', () => {
  it('permite o mesmo titular em blocos contíguos e exige intervalo entre titulares', () => {
    expect(() =>
      assertCaregiverScheduleRules(
        [
          { dayOfWeek: 1, healthUserId: 'claudia', startMinutes: 8 * 60, endMinutes: 10 * 60 },
          { dayOfWeek: 1, healthUserId: 'ricardo', startMinutes: 11 * 60, endMinutes: 12 * 60 },
          { dayOfWeek: 1, healthUserId: 'ricardo', startMinutes: 12 * 60, endMinutes: 16 * 60 },
        ],
        10,
      ),
    ).not.toThrow();
  });

  it('recusa titulares diferentes sem o intervalo mínimo', () => {
    expect(() =>
      assertCaregiverScheduleRules(
        [
          { dayOfWeek: 1, healthUserId: 'claudia', startMinutes: 8 * 60, endMinutes: 10 * 60 },
          { dayOfWeek: 1, healthUserId: 'ricardo', startMinutes: 10 * 60, endMinutes: 12 * 60 },
        ],
        10,
      ),
    ).toThrow(/trânsito/);
  });

  it('recusa sobreposição do mesmo titular', () => {
    expect(() =>
      assertCaregiverScheduleRules(
        [
          { dayOfWeek: 1, healthUserId: 'ricardo', startMinutes: 8 * 60, endMinutes: 12 * 60 },
          { dayOfWeek: 1, healthUserId: 'ricardo', startMinutes: 11 * 60, endMinutes: 13 * 60 },
        ],
        10,
      ),
    ).toThrow(/sobrepõem/);
  });
});
