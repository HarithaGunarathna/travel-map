import 'dotenv/config';
import http from 'http';
import { Server } from 'socket.io';
import { createApp } from './app';

const app = createApp();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: '*' },
});

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT ?? 4000;

server.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
