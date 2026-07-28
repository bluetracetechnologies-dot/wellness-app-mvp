import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, signToken, verifyToken } from '../src/lib/auth.js';

describe('password hashing', () => {
  it('hashes a password to a non-plaintext bcrypt string', async () => {
    const hash = await hashPassword('correct horse battery');
    expect(hash).not.toBe('correct horse battery');
    expect(hash.startsWith('$2')).toBe(true); // bcrypt prefix
  });

  it('verifies a correct password and rejects a wrong one', async () => {
    const hash = await hashPassword('s3cret-pass');
    expect(await verifyPassword('s3cret-pass', hash)).toBe(true);
    expect(await verifyPassword('wrong-pass', hash)).toBe(false);
  });
});

describe('JWT signing', () => {
  it('round-trips a payload through sign/verify', () => {
    const token = signToken({ sub: 'usr_123', email: 'a@b.com' });
    expect(typeof token).toBe('string');
    const decoded = verifyToken(token);
    expect(decoded.sub).toBe('usr_123');
    expect(decoded.email).toBe('a@b.com');
  });

  it('throws on a tampered token', () => {
    const token = signToken({ sub: 'usr_123', email: 'a@b.com' });
    expect(() => verifyToken(token + 'tampered')).toThrow();
  });
});
