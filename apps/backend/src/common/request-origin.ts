/** Origem da requisicao HTTP para trilhas LGPD/auditoria (S3.P4, S3.P5). Depende de `trust proxy`. */
export type RequestOrigin = { ip: string | null; userAgent: string | null; requestId: string | null };

type RequestLike = {
  ip?: string;
  ips?: string[];
  requestId?: string;
  headers?: Record<string, string | string[] | undefined>;
};

const MAX_UA = 300;

export function requestOrigin(req: RequestLike | null | undefined): RequestOrigin {
  if (!req) return { ip: null, userAgent: null, requestId: null };
  const ua = req.headers?.['user-agent'];
  const userAgent = (Array.isArray(ua) ? ua[0] : ua)?.slice(0, MAX_UA) ?? null;
  return {
    ip: req.ips?.[0] ?? req.ip ?? null,
    userAgent,
    requestId: req.requestId ?? null,
  };
}
