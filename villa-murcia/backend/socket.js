const socketio = require('socket.io');

function setupSockets(server) {
  const io = socketio(server, { cors: { origin: '*' } });

  io.on('connection', (socket) => {
    socket.on('joinChat', ({ remitente_id, destinatario_id }) => {
      const room = [remitente_id, destinatario_id].sort().join('-');
      console.log(`Usuario ${remitente_id} se unió a la sala ${room}`);
      socket.join(room);
    });

    socket.on('sendMessage', (data) => {
      const room = [data.remitente_id, data.destinatario_id].sort().join('-');
      io.to(room).emit('newMessage', data);
    });
  });
}

module.exports = setupSockets;
