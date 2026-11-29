import { randomUUID } from 'crypto';

export function visitorIdentity(cookieName = process.env.VISITOR_COOKIE || 'visitor_id') {
  return (req, res, next) => {
    let id = req.cookies?.[cookieName];
    if (!id) {
      id = randomUUID();
      res.cookie(cookieName, id, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 365 * 24 * 60 * 60 * 1000
      });
    }
    req.visitorId = id;
    next();
  };
}