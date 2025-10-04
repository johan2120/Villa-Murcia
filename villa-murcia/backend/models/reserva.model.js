const db = require('../config/db');

const Reserva = {
  create: (reserva, callback) => {
    const query = `
      INSERT INTO reservas (nombre, email, telefono, fecha, hora, personas, mesa_id)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(query, [
      reserva.nombre,
      reserva.email,
      reserva.telefono,
      reserva.fecha,
      reserva.hora,
      reserva.personas,
      reserva.mesa_id
    ], callback);
  },

  getAll: (callback) => {
    const sql = `
      SELECT r.*, m.nombre AS mesa
      FROM reservas r
      LEFT JOIN mesas m ON r.mesa_id = m.id
    `;
    db.query(sql, callback);
  },

  updateEstado: (id, estado, callback) => {
    const query = 'UPDATE reservas SET estado = ? WHERE id = ?';
    db.query(query, [estado, id], callback);
  }
};

module.exports = Reserva;
