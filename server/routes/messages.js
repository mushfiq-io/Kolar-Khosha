import { Router } from 'express';
import { z } from 'zod';
import { db } from '../db.js';
import { asyncHandler, ApiError } from '../lib/http.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

export function threadKey(a, b) {
  return [`${a.role}:${a.id}`, `${b.role}:${b.id}`].sort().join('|');
}

function formatMessage(m) {
  const sender = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(m.sender_id);
  return {
    id: m.id,
    threadKey: m.thread_key,
    senderId: m.sender_id,
    senderName: sender?.name || 'KolarKhosha',
    senderRole: sender?.role || 'admin',
    recipientId: m.recipient_id,
    body: m.body,
    createdAt: m.created_at,
    readAt: m.read_at,
  };
}

router.get('/threads', (req, res) => {
  const me = req.user;
  const partners = me.role === 'customer'
    ? db.prepare("SELECT id, name, email, role FROM users WHERE role IN ('seller', 'admin') ORDER BY id").all()
    : db.prepare("SELECT id, name, email, role FROM users WHERE role = 'customer' ORDER BY id").all();

  const threads = partners.map((p) => {
    const key = threadKey(me, p);
    const messages = db.prepare('SELECT * FROM messages WHERE thread_key = ? ORDER BY id').all(key);
    const last = messages.at(-1);
    const unread = messages.filter((m) => m.recipient_id === me.id && !m.read_at).length;
    return {
      partner: p,
      threadKey: key,
      lastMessage: last ? formatMessage(last) : null,
      unread,
      count: messages.length,
    };
  }).sort((a, b) => {
    const ta = a.lastMessage?.createdAt || '';
    const tb = b.lastMessage?.createdAt || '';
    return tb.localeCompare(ta);
  });

  res.json({ threads, unreadTotal: threads.reduce((s, t) => s + t.unread, 0) });
});

router.get('/history', (req, res) => {
  const partnerId = Number(req.query.with);
  const partner = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(partnerId);
  if (!partner) throw new ApiError(404, 'Conversation partner not found.');
  const key = threadKey(req.user, partner);
  const messages = db.prepare('SELECT * FROM messages WHERE thread_key = ? ORDER BY id ASC LIMIT 200').all(key).map(formatMessage);
  res.json({ threadKey: key, partner, messages });
});

router.post('/', asyncHandler((req, res) => {
  const { recipientId, body } = z.object({
    recipientId: z.number().int().positive(),
    body: z.string().trim().min(1).max(1000),
  }).parse(req.body);
  const recipient = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(recipientId);
  if (!recipient) throw new ApiError(404, 'Recipient not found.');
  if (req.user.role === 'customer' && recipient.role === 'customer') {
    throw new ApiError(403, 'Customers can only message sellers and support.');
  }
  const key = threadKey(req.user, recipient);
  const info = db.prepare('INSERT INTO messages (thread_key, sender_id, recipient_id, body) VALUES (?, ?, ?, ?)')
    .run(key, req.user.id, recipient.id, body);
  const message = formatMessage(db.prepare('SELECT * FROM messages WHERE id = ?').get(Number(info.lastInsertRowid)));

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${req.user.id}`).emit('message:new', message);
    io.to(`user:${recipient.id}`).emit('message:new', message);
  }
  res.status(201).json({ message });
}));

router.patch('/read', (req, res) => {
  const partnerId = Number(req.query.with);
  const partner = db.prepare('SELECT id, role FROM users WHERE id = ?').get(partnerId);
  if (!partner) throw new ApiError(404, 'Conversation partner not found.');
  const key = threadKey(req.user, partner);
  db.prepare("UPDATE messages SET read_at = datetime('now') WHERE thread_key = ? AND recipient_id = ? AND read_at IS NULL")
    .run(key, req.user.id);
  res.json({ ok: true });
});

export default router;
