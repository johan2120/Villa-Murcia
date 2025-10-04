const express = require('express');
const router = express.Router();
const usuarioController = require('../controllers/usuario.controller');

router.get('/admin-id', usuarioController.getAdminId);
router.get('/clientes-con-mensajes', usuarioController.getClientesConMensajes);
router.post('/register-employee', usuarioController.registerEmployee);

module.exports = router;