const { PedidoModel, estadosPermitidos } = require('../models/pedido.model');


const isNumeric = (n) => !isNaN(parseFloat(n)) && isFinite(n);

const pedidoController = {
  getAll: (_req, res) => {
    PedidoModel.getAll((err, rows) => {
      if (err) return res.status(500).json({ error: 'Error al obtener pedidos' });
      const data = rows.map(p => ({
        ...p,
        productos: (() => {
          try { return JSON.parse(p.productos); } catch { return p.productos; }
        })()
      }));
      res.json(data);
    });
  },

  getById: (req, res) => {
    PedidoModel.getById(req.params.id, (err, pedido) => {
      if (err) return res.status(500).json({ error: 'Error al buscar pedido' });
      if (!pedido) return res.status(404).json({ error: 'Pedido no encontrado' });
      try { pedido.productos = JSON.parse(pedido.productos); } catch {}
      res.json(pedido);
    });
  },

  create: (req, res) => {
    const { nombre_cliente, telefono, direccion, productos, total, estado } = req.body;

    if (!nombre_cliente || !telefono || !direccion || productos == null || total == null) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }
    if (!isNumeric(total)) {
      return res.status(400).json({ error: 'El total debe ser numérico' });
    }
    if (estado && !estadosPermitidos.includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    const pedido = {
      nombre_cliente,
      telefono,
      direccion,
      productos,
      total: Number(total),
      estado
    };

    PedidoModel.create(pedido, (err, result) => {
      if (err) return res.status(500).json({ error: 'Error al crear pedido' });
      res.status(201).json({ id: result.insertId, ...pedido });
    });
  },

  updateEstado: (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    if (!estado || !estadosPermitidos.includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    PedidoModel.updateEstado(id, estado, (err, result) => {
      if (err) return res.status(500).json({ error: 'Error al actualizar estado' });
      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Pedido no encontrado' });
      }

      // if (broadcast) broadcast('pedido:estado-actualizado', { id, estado });
      res.json({ success: true, id, estado });
    });
  }
};

module.exports = pedidoController;
