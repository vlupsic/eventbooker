import bcrypt from 'bcrypt';

const DEFAULT_SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 10);

export async function hashPassword(plain, saltRounds = DEFAULT_SALT_ROUNDS) {
  if (typeof plain !== 'string' || plain.trim().length === 0) {
    throw new Error('Password must be a non-empty string');
  }
  const normalized = plain.normalize('NFKC');
  return bcrypt.hash(normalized, saltRounds);
}

export async function verifyPassword(plain, hash) {
  if (typeof plain !== 'string' || typeof hash !== 'string' || hash.length < 20) {
    return false;
  }
  try {
    const normalized = plain.normalize('NFKC');
    return await bcrypt.compare(normalized, hash);
  } catch {
    return false;
  }
}
