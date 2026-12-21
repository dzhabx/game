const express = require('express');
const http = require('http');
const { WebSocketServer, WebSocket } = require('ws');
const path = require('path');

const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true, service: 'sector-nine' }));
const server = http.createServer(app);
const wss = new WebSocketServer({ server });
const rooms = new Map();
let nextId = 1;

function send(ws, data) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data));
}
function broadcast(room, data, except) {
  for (const client of room.clients) if (client !== except) send(client, data);
}
wss.on('connection', (ws, req) => {
  const url = new URL(req.url, 'http://localhost');
  const roomCode = (url.searchParams.get('room') || 'PUBLIC').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8) || 'PUBLIC';
  const name = (url.searchParams.get('name') || 'Player').replace(/[<>]/g, '').slice(0, 16) || 'Player';
  const id = String(nextId++);
  let room = rooms.get(roomCode);
  if (!room) { room = { clients: new Set() }; rooms.set(roomCode, room); }
  ws.roomCode = roomCode; ws.playerId = id; ws.playerName = name;
  room.clients.add(ws);
  send(ws, { type: 'welcome', id, room: roomCode });
  send(ws, { type: 'roster', players: [...room.clients].filter(c => c !== ws).map(c => ({ id: c.playerId, name: c.playerName })) });
  broadcast(room, { type: 'state', id, name, x: 0, z: 0, yaw: 0 }, ws);

  ws.on('message', raw => {
    if (raw.length > 2048) return;
    let msg; try { msg = JSON.parse(raw.toString()); } catch { return; }
    if (msg.type !== 'state') return;
    const x = Number(msg.x), z = Number(msg.z), yaw = Number(msg.yaw);
    if (![x,z,yaw].every(Number.isFinite) || Math.abs(x) > 32 || Math.abs(z) > 32) return;
    broadcast(room, { type: 'state', id, name, x, z, yaw }, ws);
  });
  ws.on('close', () => {
    room.clients.delete(ws);
    broadcast(room, { type: 'leave', id }, ws);
    if (room.clients.size === 0) rooms.delete(roomCode);
  });
});
const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`Sector Nine running on port ${port}`));
