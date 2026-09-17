const KEY = 'samu.cru.attendanceId';

export function getSamuCruAttendanceId(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setSamuCruAttendanceId(id: string): void {
  try {
    sessionStorage.setItem(KEY, id);
  } catch {
    /* ignore */
  }
}
