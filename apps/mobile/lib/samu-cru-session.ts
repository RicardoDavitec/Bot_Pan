let attendanceId: string | null = null;

export function getSamuCruAttendanceId(): string | null {
  return attendanceId;
}

export function setSamuCruAttendanceId(id: string): void {
  attendanceId = id;
}
