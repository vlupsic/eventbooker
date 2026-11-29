import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET;
const EXPIRES_IN = process.env.JWT_EXPIRES || '7d';
export const AUTH_COOKIE = process.env.COOKIE_NAME || 'Token';

function toMs(v) {
  if (!v) return 0;
  if (typeof v === 'number') return v;
  const m = String(v).trim().match(/^(\d+)([smhd])?$/i);
  if (!m) return 0;
  const n = Number(m[1]);
  const u = (m[2] || 's').toLowerCase();
  const map = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 };
  return n * (map[u] || 1000);
}

export function signToken(payload, options = {}) {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN, ...options });
}

export function verifyToken(token) {
  return jwt.verify(token, SECRET);
}

// export function decodeToken(token) {
//   return jwt.decode(token);
// }

export function authCookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: toMs(EXPIRES_IN)
  };
}