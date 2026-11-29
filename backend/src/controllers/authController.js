import authService from '../services/authService.js';
import { AUTH_COOKIE, authCookieOptions } from '../utils/jwt.js';

export const authController = {
  login: async (req, res, next) => {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

      const { token, user } = await authService.login(email, password);
      res.cookie(AUTH_COOKIE, token, authCookieOptions());
      res.status(200).json({ user });
    } catch (err) {
      next(err);
    }
  },

  me: async (req, res, next) => {
    try {
      if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
      const user = await authService.getProfileById(req.user.id);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  },

  logout: async (_req, res, next) => {
    try {
      const opts = authCookieOptions();
      res.clearCookie(AUTH_COOKIE, { httpOnly: true, sameSite: opts.sameSite, secure: opts.secure });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
};

export default authController;