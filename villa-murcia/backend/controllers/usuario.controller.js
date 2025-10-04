const db = require('../config/db');
const bcrypt = require('bcrypt');

exports.getAdminId = (req, res) => {
  db.query(
    "SELECT id FROM usuarios WHERE rol = 'trabajador' LIMIT 1",
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Error en la consulta' });
      if (rows.length === 0) return res.status(404).json({ error: 'No trabajador found' });
      res.json({ adminId: rows[0].id });
    }
  );
};

exports.getClientesConMensajes = (req, res) => {
  db.query(
    `SELECT DISTINCT u.id, u.nombre, u.email
     FROM mensajes m
     JOIN usuarios u ON m.remitente_id = u.id OR m.destinatario_id = u.id
     WHERE u.rol = 'cliente'`,
    (err, rows) => {
      if (err) return res.status(500).json({ error: 'Error al obtener clientes' });
      res.json(rows);
    }
  );
};

exports.registerEmployee = async (req, res) => {
  const { nombre, email, password } = req.body;
  if (!nombre || !email || !password) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios' });
  }
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    db.query(
      'INSERT INTO usuarios (nombre, email, password, rol) VALUES (?, ?, ?, "trabajador")',
      [nombre, email, hashedPassword],
      (err, result) => {
        if (err) {
          return res.status(500).json({ message: 'Error al registrar empleado', error: err });
        }
        res.status(201).json({ message: 'Empleado registrado correctamente' });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Error al encriptar contraseña', error });
  }
};