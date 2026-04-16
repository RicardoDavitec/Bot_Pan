import { randomUUID } from 'crypto';
import type { NextFunction, Request, Response } from 'express';

type RequestWithId = Request & { requestId?: string; appChannel?: string };

export function requestIdMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const request = req as RequestWithId;
  const headerId = req.header('x-request-id');
  request.requestId = headerId && headerId.trim().length > 0 ? headerId : randomUUID();
  const channel = req.header('x-app-channel')?.trim();
  request.appChannel = channel && channel.length > 0 ? channel : undefined;
  next();
}
