import { verifyToken, AUTH_COOKIE } from '../utils/jwt.js';

function extractToken(req) {
  const h = req.headers?.authorization || '';
  if (h.startsWith('Bearer ')) return h.slice(7);
  return req.cookies?.[AUTH_COOKIE] || null;
}

export function auth(required = true) {
  return (req, res, next) => {
    const token = extractToken(req);
    if (!token) {
      if (required) return res.status(401).json({ error: 'Unauthorized' });
      req.user = null;
      return next();
    }
    try {
      const payload = verifyToken(token);
      req.user = payload || null;
      if (required && (!payload || payload.active === false)) {
        return res.status(403).json({ error: 'Forbidden' });
      }
      next();
    } catch {
      if (required) return res.status(401).json({ error: 'Invalid token' });
      req.user = null;
      next();
    }
  };
}

export const optionalAuth = auth(false);