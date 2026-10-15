export function orderedPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

/** S2.P3 (SUG-027): atendimento em curso; a importacao pelo SAMU nao fecha a sala. */
export const ROOM_ACTIVE_STATUSES = ['OPEN', 'ACKNOWLEDGED', 'IN_PROGRESS'] as const;

export function canWriteRoom(status: string): boolean {
  return (ROOM_ACTIVE_STATUSES as readonly string[]).includes(status);
}

export const ROOM_BODY_MAX = 2000;
