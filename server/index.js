const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const crypto = require('crypto');

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// Track rooms: roomId → Set of socket IDs
const rooms = new Map();

io.on('connection', (socket) => {
  console.log(`[+] Socket connected: ${socket.id}`);

  // ── CREATE ROOM ──────────────────────────────────────────
  socket.on('create-room', () => {
    const roomId = crypto.randomBytes(4).toString('hex');
    rooms.set(roomId, new Set([socket.id]));
    socket.join(roomId);
    socket.emit('room-created', roomId);
    console.log(`[room] Created: ${roomId} | room size: ${rooms.get(roomId).size}`);
  });

  // ── JOIN ROOM ─────────────────────────────────────────────
  socket.on('join-room', (roomId) => {
    if (!rooms.has(roomId)) {
      socket.emit('room-error', 'Room not found');
      return;
    }
    const room = rooms.get(roomId);
    if (room.size >= 2) {
      socket.emit('message', 'Room is full');
      return;
    }
    room.add(socket.id);
    socket.join(roomId);
    socket.emit('room-joined', roomId);
    // Tell the sender a peer arrived
    socket.to(roomId).emit('peer-joined');
    console.log(`[room] ${socket.id} joined: ${roomId}`);
  });

  // ── RELAY WebRTC SIGNALS ──────────────────────────────────
  // Sender emits offer → server relays to receiver
  // Receiver emits answer → server relays to sender
  // Both emit ICE candidates → relayed to the other peer
  socket.on('signal', ({ roomId, data }) => {
    socket.to(roomId).emit('signal', data);
  });

  // ── DISCONNECT ────────────────────────────────────────────
  socket.on('disconnecting', () => {
    socket.rooms.forEach((roomId) => {
      if (rooms.has(roomId)) {
        rooms.get(roomId).delete(socket.id);
        if (rooms.get(roomId).size === 0) {
          rooms.delete(roomId);
          console.log(`[room] Deleted empty room: ${roomId}`);
        } else {
          // Notify remaining peer
          socket.to(roomId).emit('peer-disconnected');
        }
      }
    });
  });

  socket.on('disconnect', () => {
    console.log(`[-] Socket disconnected: ${socket.id}`);
  });
});

// Health check endpoint (useful for Render deployment later)
app.get('/health', (_, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Signaling server running on port ${PORT}`);
});