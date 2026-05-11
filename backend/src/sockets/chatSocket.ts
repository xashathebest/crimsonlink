import { Server } from 'socket.io';

export function registerChatSocket(io: Server) {
  io.on('connection', (socket) => {
    socket.on('room:join', (roomId: string) => {
      socket.join(roomId);
      socket.to(roomId).emit('presence:update');
    });

    socket.on('typing:start', ({ roomId, username }) => {
      socket.to(roomId).emit('typing:start', { username });
    });

    socket.on('typing:stop', ({ roomId, username }) => {
      socket.to(roomId).emit('typing:stop', { username });
    });

    socket.on('room:leave', (roomId: string) => {
      socket.leave(roomId);
    });
  });
}

