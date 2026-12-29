import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../db.js';
import { asyncHandler, ApiError } from '../lib/http.js';
import { requireAuth, setAuthCookie, clearAuthCookie } from '../middleware/auth.js';

const router = Router();
const publicUser = (u) => ({
  id: u.id, name: u.name, email: u.email, role: u.role,
  phone: u.phone || '', address: u.address || '', created_at: u.created_at,
});

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(100),
  phone: z.string().trim().max(30).optional(),
  address: z.string().trim().max(200).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

router.post('/register', asyncHandler((req, res) => {
  const data = registerSchema.parse(req.body);
  const email = data.email.toLowerCase();
  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    throw new ApiError(409, 'An account with that email already exists.');
  }
  const hash = bcrypt.hashSync(data.password, 10);
  const info = db.prepare(`
    INSERT INTO users (name, email, password_hash, role, phone, address)
    VALUES (?, ?, ?, 'customer', ?, ?)
  `).run(data.name, email, hash, data.phone || '', data.address || '');
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(info.lastInsertRowid));
  setAuthCookie(res, user);
  res.status(201).json({ user: publicUser(user) });
}));

router.post('/login', asyncHandler((req, res) => {
  const data = loginSchema.parse(req.body);
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(data.email.toLowerCase());
  if (!user || !bcrypt.compareSync(data.password, user.password_hash)) {
    throw new ApiError(401, 'Incorrect email or password.');
  }
  setAuthCookie(res, user);
  res.json({ user: publicUser(user) });
}));

router.post('/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  res.json({ user: req.user ? publicUser(req.user) : null });
});

router.patch('/profile', requireAuth, asyncHandler((req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: z.string().trim().max(30).optional(),
    address: z.string().trim().max(200).optional(),
  });
  const data = schema.parse(req.body);
  db.prepare('UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), address = COALESCE(?, address) WHERE id = ?')
    .run(data.name ?? null, data.phone ?? null, data.address ?? null, req.user.id);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  res.json({ user: publicUser(user) });
}));

export default router;
