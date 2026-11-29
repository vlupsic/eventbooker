import userRepository from '../repositories/userRepository.js';
import { hashPassword } from '../utils/password.js';
import { parsePagination } from '../utils/pagination.js';

function assertRole(role) {
  if (!['admin', 'event_creator'].includes(role)) {
    const e = new Error('Invalid role');
    e.status = 400;
    throw e;
  }
}

function assertStatus(status) {
  if (!['active', 'inactive'].includes(status)) {
    const e = new Error('Invalid status');
    e.status = 400;
    throw e;
  }
}

function toPublic(u) {
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName ?? u.first_name,
    lastName: u.lastName ?? u.last_name,
    role: u.role,
    status: u.status,
    createdAt: u.createdAt ?? u.created_at
  };
}

export const userService = {
  async list(query) {
    const { page, limit, offset } = parsePagination(query);
    const search = query.search || '';
    const role = query.role || null;
    const status = query.status || null;
    const { rows, total } = await userRepository.listUsers({ offset, limit, search, role, status });
    return { data: rows.map(toPublic), meta: { page, limit, total, pageCount: Math.ceil(total / limit) } };
  },

  async getById(id) {
    const u = await userRepository.getById(id);
    if (!u) {
      const e = new Error('User not found');
      e.status = 404;
      throw e;
    }
    return toPublic(u);
  },

  async create(payload) {
    const { email, firstName, lastName, role, status = 'active', password } = payload || {};
    if (!email || !firstName || !lastName || !role || !password) {
      const e = new Error('Missing required fields');
      e.status = 400;
      throw e;
    }
    assertRole(role);
    assertStatus(status);
    if (await userRepository.isEmailTaken(email)) {
      const e = new Error('Email already in use');
      e.status = 409;
      throw e;
    }
    const passwordHash = await hashPassword(password);
    const id = await userRepository.createUser({ email, firstName, lastName, role, status, passwordHash });
    const created = await userRepository.getById(id);
    return toPublic(created);
  },

  async update(id, payload) {
    const { email, firstName, lastName, role, status, password } = payload || {};
    if (email && await userRepository.isEmailTaken(email, id)) {
      const e = new Error('Email already in use');
      e.status = 409;
      throw e;
    }
    if (role !== undefined) assertRole(role);
    if (status !== undefined) assertStatus(status);
    if (password) {
      const passwordHash = await hashPassword(password);
      await userRepository.updatePassword(id, passwordHash);
    }
    const affected = await userRepository.updateUser(id, { email, firstName, lastName, role, status });
    if (affected === 0 && !password) {
      const exists = await userRepository.getById(id);
      if (!exists) {
        const e = new Error('User not found');
        e.status = 404;
        throw e;
      }
    }
    const updated = await userRepository.getById(id);
    return toPublic(updated);
  },

  async setStatus(id, status) {
    assertStatus(status);
    const u = await userRepository.getById(id);
    if (!u) {
      const e = new Error('User not found');
      e.status = 404;
      throw e;
    }
    if (u.role === 'admin' && status !== 'active') {
      const e = new Error('Admin cannot be deactivated');
      e.status = 400;
      throw e;
    }
    await userRepository.setStatus(id, status);
    const after = await userRepository.getById(id);
    return toPublic(after);
  },

  async remove(id) {
    const u = await userRepository.getById(id);
    if (!u) {
      const e = new Error('User not found');
      e.status = 404;
      throw e;
    }
    if (u.role === 'admin') {
      const e = new Error('Admin cannot be deleted');
      e.status = 400;
      throw e;
    }
    await userRepository.deleteUser(id);
    return { ok: true };
  },
};

export default userService;