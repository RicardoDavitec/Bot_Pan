/** CO1 — espelha BOT_PAN_OPERATOR_PROFILES (default on após aprovação do plano). */
export function operatorProfilesEnabled(): boolean {
  const raw = import.meta.env.VITE_BOT_PAN_OPERATOR_PROFILES?.trim().toLowerCase();
  if (raw === undefined || raw === '') return true;
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on';
}

export function adminBranchLabel(branch: string | null | undefined): string {
  if (!branch) return '';
  if (!operatorProfilesEnabled()) return branch;
  if (branch === 'MASTER') return 'Master';
  if (branch === 'PANIC') return 'Operador pânico';
  if (branch === 'HEALTH') return 'Operador saúde';
  if (branch === 'BOTH') return 'Operador pânico & saúde';
  return branch;
}
