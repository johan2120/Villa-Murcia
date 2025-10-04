const Producto = require('../models/producto.model');

const productoController = {
  getAll: (req, res) => {
    Producto.getAll((err, results) => {
      if (err) return res.status(500).json({ error: 'Error al obtener productos' });
      res.json(results);
    });
  },

  getById: (req, res) => {
    const { id } = req.params;
    Producto.getById(id, (err, results) => {
      if (err) return res.status(500).json({ error: 'Error al obtener producto' });
      if (!results || results.length === 0) return res.status(404).json({ error: 'Producto no encontrado' });
      res.json(results[0]);
    });
  },

  create: (req, res) => {
    const { nombre, descripcion, precio, imagen, disponible } = req.body;
    if (!nombre || !descripcion || !precio) {
      return res.status(400).json({ error: 'Nombre, descripción y precio son obligatorios' });
    }
    const producto = {
      nombre,
      descripcion,
      precio,
      imagen: imagen || null,
      disponible: disponible !== undefined ? disponible : true
    };
    Producto.create(producto, (err) => {
      if (err) return res.status(500).json({ error: 'Error al crear producto' });
      res.status(201).json({ message: 'Producto creado correctamente' });
    });
  },

  update: (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, precio, imagen, disponible } = req.body;
    const producto = {
      nombre,
      descripcion,
      precio,
      imagen: imagen || null,
      disponible: disponible !== undefined ? disponible : true
    };
    Producto.update(id, producto, (err) => {
      if (err) return res.status(500).json({ error: 'Error al actualizar producto' });
      res.json({ message: 'Producto actualizado correctamente' });
    });
  },

  delete: (req, res) => {
    const { id } = req.params;
    Producto.delete(id, (err) => {
      if (err) return res.status(500).json({ error: 'Error al eliminar producto' });
      res.json({ message: 'Producto eliminado correctamente' });
    });
  }
};

module.exports = productoController;

