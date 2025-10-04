// models/pedido.model.js
const db = require('../config/db');

const estadosPermitidos = [
  'pendiente',
  'confirmado',
  'preparar',
  'listo',
  'en_camino',
  'entregado'
];

const PedidoModel = {
  getAll: (cb) => {
    db.query('SELECT * FROM pedidos ORDER BY id DESC', cb);
  },

  getById: (id, cb) => {
    db.query('SELECT * FROM pedidos WHERE id = ?', [id], (err, rows) => {
      if (err) return cb(err);
      cb(null, rows[0] || null);
    });
  },

  create: (pedido, cb) => {
    const sql = `
      INSERT INTO pedidos (nombre_cliente, telefono, direccion, productos, total, estado, fecha)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    db.query(
      sql,
      [
        pedido.nombre_cliente,
        pedido.telefono,
        pedido.direccion,
        JSON.stringify(pedido.productos),
        pedido.total,
        (pedido.estado && estadosPermitidos.includes(pedido.estado))
          ? pedido.estado
          : 'pendiente',
        pedido.fecha || new Date()
      ],
      cb
    );
  },

  updateEstado: (id, estado, cb) => {
    db.query('UPDATE pedidos SET estado = ? WHERE id = ?', [estado, id], (err, result) => {
      if (err) return cb(err);
      cb(null, result); 
    });
  }
};

module.exports = { PedidoModel, estadosPermitidos };
