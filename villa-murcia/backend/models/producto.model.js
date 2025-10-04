const db = require('../config/db');

const Producto = {
  getAll: (callback) => {
    db.query('SELECT * FROM productos', callback);
  },

  getById: (id, callback) => {
    db.query('SELECT * FROM productos WHERE id = ?', [id], callback);
  },

  create: (producto, callback) => {
    const query = 'INSERT INTO productos (nombre, descripcion, precio, imagen, disponible) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [producto.nombre, producto.descripcion, producto.precio, producto.imagen, producto.disponible], callback);
  },

  update: (id, producto, callback) => {
    const query = 'UPDATE productos SET nombre = ?, descripcion = ?, precio = ?, imagen = ?, disponible = ? WHERE id = ?';
    db.query(query, [producto.nombre, producto.descripcion, producto.precio, producto.imagen, producto.disponible, id], callback);
  },

  delete: (id, callback) => {
    db.query('DELETE FROM productos WHERE id = ?', [id], callback);
  }
};

module.exports = Producto;
