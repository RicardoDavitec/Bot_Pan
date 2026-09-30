export function adminBranchLabel(branch: string | null | undefined): string {
  if (!branch) return '';
  if (branch === 'MASTER') return 'Master';
  if (branch === 'PANIC') return 'Operador pânico';
  if (branch === 'HEALTH') return 'Operador saúde';
  if (branch === 'BOTH') return 'Operador pânico & saúde';
  return branch;
}
