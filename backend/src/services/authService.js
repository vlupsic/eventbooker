import userRepository from '../repositories/userRepository.js';
import { verifyPassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';

function toPublicUser(r) {
  return {
    id: r.id,
    email: r.email,
    firstName: r.first_name ?? r.firstName,
    lastName: r.last_name ?? r.lastName,
    role: r.role,
    status: r.status,
    createdAt: r.created_at ?? r.createdAt
  };
}

export const authService = {
  async login(email, password) {
    const u = await userRepository.getByEmail(email);
    if (!u) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }
    if (u.status !== 'active') {
      const err = new Error('Account is inactive');
      err.status = 403;
      throw err;
    }
    const ok = await verifyPassword(password, u.passwordHash);
    if (!ok) {
      const err = new Error('Invalid credentials');
      err.status = 401;
      throw err;
    }
    const payload = {
      id: u.id,
      email: u.email,
      role: u.role,
      status: u.status,
      firstName: u.first_name,
      lastName: u.last_name
    };
    const token = signToken(payload);
    return { token, user: toPublicUser(u) };
  },

  async getProfileById(id) {
    const user = await userRepository.getById(id);
    if (!user) {
      const err = new Error('User not found');
      err.status = 404;
      throw err;
    }
    return user;
  }
};

export default authService;