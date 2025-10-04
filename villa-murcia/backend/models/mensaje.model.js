const db = require('../config/db');

const Mensaje = {};

Mensaje.create = (data, callback) => {
  const { remitente_id, destinatario_id, mensaje, fecha } = data;
  db.query(
    'INSERT INTO mensajes (remitente_id, destinatario_id, mensaje, fecha) VALUES (?, ?, ?, ?)',
    [remitente_id, destinatario_id, mensaje, fecha],
    callback
  );
};

Mensaje.getByChat = (remitente_id, destinatario_id, callback) => {
  db.query(
    `SELECT m.*, u1.nombre AS remitente_nombre, u2.nombre AS destinatario_nombre
     FROM mensajes m
     JOIN usuarios u1 ON m.remitente_id = u1.id
     JOIN usuarios u2 ON m.destinatario_id = u2.id
     WHERE (m.remitente_id = ? AND m.destinatario_id = ?) OR (m.remitente_id = ? AND m.destinatario_id = ?)
     ORDER BY m.fecha ASC`,
    [remitente_id, destinatario_id, destinatario_id, remitente_id],
    callback
  );
};

module.exports = Mensaje;