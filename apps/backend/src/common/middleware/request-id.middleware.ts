import { randomUUID } from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { runWithRequestOrigin } from '../request-context';

type RequestWithId = Request & { requestId?: string };

const MAX_REQUEST_ID = 100;

export function requestIdMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const request = req as RequestWithId;
  const headerId = req.header('x-request-id')?.trim().slice(0, MAX_REQUEST_ID);
  request.requestId = headerId ? headerId : randomUUID();
  runWithRequestOrigin(request, next);
}
