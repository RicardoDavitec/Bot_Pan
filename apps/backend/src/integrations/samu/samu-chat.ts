export type SamuChatMessage = {
  id: string;
  body: string;
  createdAt: string;
  authorKind: string;
  authorLabel: string;
};

export function parseSamuChatMessage(input: unknown): SamuChatMessage | null {
  if (!input || typeof input !== 'object') return null;
  const row = input as Record<string, unknown>;
  if (typeof row.id !== 'string' || typeof row.body !== 'string') return null;
  const createdAt =
    typeof row.createdAt === 'string'
      ? row.createdAt
      : row.createdAt instanceof Date
        ? row.createdAt.toISOString()
        : null;
  if (!createdAt) return null;
  return {
    id: row.id,
    body: row.body,
    createdAt,
    authorKind: typeof row.authorKind === 'string' ? row.authorKind : 'CRU',
    authorLabel: typeof row.authorLabel === 'string' ? row.authorLabel : 'CRU',
  };
}
