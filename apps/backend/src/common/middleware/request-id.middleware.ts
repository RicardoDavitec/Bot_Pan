import { randomUUID } from 'crypto';
import type { NextFunction, Request, Response } from 'express';

type RequestWithId = Request & { requestId?: string };

export function requestIdMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const request = req as RequestWithId;
  const headerId = req.header('x-request-id');
  request.requestId = headerId && headerId.trim().length > 0 ? headerId : randomUUID();
  next();
}
