export function orderedPair(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

export function canWriteRoom(status: string): boolean {
  return status === 'OPEN' || status === 'ACKNOWLEDGED';
}

export const ROOM_BODY_MAX = 2000;
