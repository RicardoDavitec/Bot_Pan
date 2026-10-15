import { AsyncLocalStorage } from 'async_hooks';
import { requestOrigin, type RequestOrigin } from './request-origin';

/** S3.P5 (SUG-024): origem da requisicao corrente, aberta pelo middleware de request-id. */
const storage = new AsyncLocalStorage<RequestOrigin>();

export function runWithRequestOrigin<T>(req: Parameters<typeof requestOrigin>[0], fn: () => T): T {
  return storage.run(requestOrigin(req), fn);
}

export function currentRequestOrigin(): RequestOrigin | undefined {
  return storage.getStore();
}

/** Campos de origem para `auditLog.create`; vazio fora de requisicao HTTP (workers). */
export function auditOrigin(): { ip?: string | null; userAgent?: string | null; requestId?: string | null } {
  const origin = storage.getStore();
  return origin ? { ip: origin.ip, userAgent: origin.userAgent, requestId: origin.requestId } : {};
}
