const Reserva = require('../models/reserva.model');

const reservaController = {
 
  create: (req, res) => {
    const { nombre, email, telefono, fecha, hora, personas, mesa_id } = req.body;
    if (!nombre || !email || !telefono || !fecha || !hora || !personas || !mesa_id) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios' });
    }

    Reserva.create({ nombre, email, telefono, fecha, hora, personas, mesa_id   }, (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Error al guardar la reserva' });
      }
      res.status(201).json({ message: 'Reserva creada correctamente' });
    });
  },

  
  getAll: (req, res) => {
    Reserva.getAll((err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Error al obtener reservas' });
      }
      res.status(200).json(results);
    });
  },


  updateEstado: (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;
    if (!['pendiente', 'confirmada', 'cancelada'].includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }
    Reserva.updateEstado(id, estado, (err) => {
      if (err) return res.status(500).json({ error: 'Error al actualizar estado' });
      res.json({ message: 'Estado actualizado' });
    });
  }
};

module.exports = reservaController;
