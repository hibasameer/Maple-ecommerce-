import jwt from 'jsonwebtoken';

const SECRET = () => process.env.JWT_SECRET || 'dev-insecure-secret';

export function signToken(payload) {
  return jwt.sign(payload, SECRET(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, SECRET());
}
