const express = require('express');
const router = express.Router();
const mensajeController = require('../controllers/mensaje.controller');

router.post('/', mensajeController.create);
router.get('/', mensajeController.getByChat); // <-- Cambia esto

module.exports = router;