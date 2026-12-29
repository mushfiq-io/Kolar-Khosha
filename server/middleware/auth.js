import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import { ApiError } from '../lib/http.js';

const COOKIE_NAME = 'kk_token';
const SECRET = process.env.JWT_SECRET || 'kolarkhosha-dev-secret-change-in-production';

export function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

export function tokenFromSocket(socket) {
  const cookies = parseCookies(socket.handshake.headers.cookie || '');
  const authHeader = socket.handshake.auth?.token;
  return cookies[COOKIE_NAME] || (typeof authHeader === 'string' ? authHeader.replace(/^Bearer\s+/i, '') : null);
}

export function verifyToken(token) {
  if (!token) return null;
  try {
    const payload = jwt.verify(token, SECRET);
    const user = db.prepare('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ?').get(payload.sub);
    return user || null;
  } catch {
    return null;
  }
}

export function setAuthCookie(res, user) {
  const token = jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE === 'true',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  return token;
}

export function clearAuthCookie(res) {
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

export function authenticate(req, res, next) {
  req.user = verifyToken(req.cookies?.[COOKIE_NAME] || null);
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return next(new ApiError(401, 'Please log in to continue.'));
  next();
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(new ApiError(401, 'Please log in to continue.'));
    if (!roles.includes(req.user.role)) return next(new ApiError(403, 'You do not have permission for this action.'));
    next();
  };
}

// Only customers may own a bag or check out; sellers and admins operate dashboards.
export const requireCustomer = requireRole('customer');
