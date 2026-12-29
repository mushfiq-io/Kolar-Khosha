import { Server } from 'socket.io';
import { db } from './db.js';
import { verifyToken, tokenFromSocket } from './middleware/auth.js';
import { threadKey } from './routes/messages.js';

export function attachRealtime(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true },
  });

  io.use((socket, next) => {
    const user = verifyToken(tokenFromSocket(socket));
    if (!user) return next(new Error('Authentication required'));
    socket.data.user = user;
    next();
  });

  io.on('connection', (socket) => {
    const user = socket.data.user;
    socket.join(`user:${user.id}`);

    socket.on('message:send', ({ recipientId, body }, ack) => {
      try {
        const targetId = Number(recipientId);
        const text = typeof body === 'string' ? body.trim().slice(0, 1000) : '';
        const recipient = db.prepare('SELECT id, name, role FROM users WHERE id = ?').get(targetId);
        if (!recipient || !text) return ack?.({ error: 'Invalid message.' });
        if (user.role === 'customer' && recipient.role === 'customer') {
          return ack?.({ error: 'Not allowed.' });
        }
        const key = threadKey(user, recipient);
        const info = db.prepare('INSERT INTO messages (thread_key, sender_id, recipient_id, body) VALUES (?, ?, ?, ?)')
          .run(key, user.id, recipient.id, text);
        const row = db.prepare('SELECT * FROM messages WHERE id = ?').get(Number(info.lastInsertRowid));
        const message = {
          id: row.id, threadKey: key, senderId: user.id, senderName: user.name,
          senderRole: user.role, recipientId: recipient.id, body: row.body,
          createdAt: row.created_at, readAt: null,
        };
        io.to(`user:${user.id}`).emit('message:new', message);
        io.to(`user:${recipient.id}`).emit('message:new', message);
        ack?.({ message });
      } catch (err) {
        ack?.({ error: 'Could not send message.' });
      }
    });

    socket.on('typing', ({ recipientId, typing }) => {
      io.to(`user:${Number(recipientId)}`).emit('typing', { senderId: user.id, typing: Boolean(typing) });
    });
  });

  return io;
}
