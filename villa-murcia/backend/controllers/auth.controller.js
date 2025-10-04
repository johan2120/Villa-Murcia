const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuario.model');

const authController = {
  register: (req, res) => {
    const { nombre, email, password, rol } = req.body;

    
    if (!nombre || !email || !password) {
      return res.status(400).json({ message: 'Todos los campos son obligatorios' });
    }

    Usuario.findByEmail(email, (err, results) => {
      if (results.length > 0) {
        return res.status(400).json({ message: 'El correo ya está registrado' });
      }

      const hashedPassword = bcrypt.hashSync(password, 10);
      Usuario.create({ nombre, email, password: hashedPassword, rol: rol || 'cliente' }, (err) => {
        if (err) return res.status(500).json({ message: 'Error al registrar usuario' });
        return res.status(201).json({ message: 'Usuario registrado correctamente' });
      });
    });
  },

  login: (req, res) => {
    const { email, password } = req.body;

    Usuario.findByEmail(email, (err, results) => {
      if (err || results.length === 0) {
        return res.status(401).json({ message: 'Credenciales inválidas' });
      }

      const user = results[0];
      const isValid = bcrypt.compareSync(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: 'Credenciales inválidas' });
      }

      const token = jwt.sign({ id: user.id, rol: user.rol }, process.env.JWT_SECRET, {
        expiresIn: '1d'
      });

      res.json({
        message: 'Login exitoso',
        token,
        usuario: {
          id: user.id,
          nombre: user.nombre,
          email: user.email,
          rol: user.rol
        }
      });
    });
  }
};

module.exports = authController;
