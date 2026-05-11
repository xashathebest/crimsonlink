import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { createApp } from './app.js';
import { env } from './config/env.js';
import { registerChatSocket } from './sockets/chatSocket.js';

const httpServer = createServer(createApp());
const io = new Server(httpServer, {
  cors: {
    origin: env.clientOrigin === '*' ? true : env.clientOrigin,
  },
});

registerChatSocket(io);

httpServer.listen(env.port, () => {
  console.log(`CrimsonLink API listening on http://localhost:${env.port}`);
});

