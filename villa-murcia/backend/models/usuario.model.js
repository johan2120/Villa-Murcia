const db = require('../config/db');

const Usuario = {
  create: (usuario, callback) => {
    const query = 'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, ?)';
    db.query(query, [usuario.nombre, usuario.email, usuario.password, usuario.rol], callback);
  },
  findByEmail: (email, callback) => {
    db.query('SELECT * FROM usuarios WHERE email = ?', [email], callback);
  },
  getClientesConMensajes: (callback) => {
    db.query(
      `SELECT DISTINCT u.* FROM usuarios u
       JOIN mensajes m ON u.id = m.remitente_id OR u.id = m.destinatario_id
       WHERE u.rol = 'cliente'`,
      callback
    );
  }
};

module.exports = Usuario;
