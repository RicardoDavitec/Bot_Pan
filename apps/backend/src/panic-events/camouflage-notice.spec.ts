import {
  camouflageResponderLabel,
  camouflageResponderSuffix,
  isCamouflageTriggerMode,
} from './camouflage-notice';

describe('camouflage-notice (RN-044)', () => {
  it('reconhece CAMOUFLAGE', () => {
    expect(isCamouflageTriggerMode('CAMOUFLAGE')).toBe(true);
    expect(isCamouflageTriggerMode('DEFAULT')).toBe(false);
    expect(isCamouflageTriggerMode(null)).toBe(false);
  });

  it('sufixo e rotulo so em camuflagem', () => {
    expect(camouflageResponderSuffix('CAMOUFLAGE')).toMatch(/camuflado/i);
    expect(camouflageResponderSuffix('DEFAULT')).toBe('');
    expect(camouflageResponderLabel('CAMOUFLAGE')).toBe('Modo camuflado');
    expect(camouflageResponderLabel('HEALTH')).toBeNull();
  });
});
