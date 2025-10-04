const Mensaje = require('../models/mensaje.model');

exports.create = (req, res) => {
  const { remitente_id, destinatario_id, mensaje } = req.body;
  const fecha = new Date();
  Mensaje.create({ remitente_id, destinatario_id, mensaje, fecha }, (err, result) => {
    if (err) return res.status(500).json({ error: 'Error al guardar mensaje' });
    res.json({ success: true, id: result.insertId });
  });
};

exports.getByChat = (req, res) => {
  const { remitente_id, destinatario_id } = req.query;
  Mensaje.getByChat(remitente_id, destinatario_id, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Error al obtener mensajes' });
    res.json(rows);
  });
};