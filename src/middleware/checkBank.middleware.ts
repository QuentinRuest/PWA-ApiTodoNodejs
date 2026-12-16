import type { NextFunction, Request, Response } from 'express';

export default function checkBank(req: Request, res: Response, next: NextFunction): void {
  const IncomingAppId = process.env.APP_ID;
  const IncomingClientId = process.env.CLIENT_ID;

  if (!IncomingAppId || !IncomingClientId) {
    res.status(503).json({ ok: false, error: 'Configuration bancaire incomplète.' });
    return;
  }

  const appId = req.get('x-app-id');
  const clientId = req.get('x-client-id');

  if (appId !== IncomingAppId || clientId !== IncomingClientId) {
    res.status(403).json({ ok: false, error: 'Identifiants invalides.' });
    return;
  }

  next();
}