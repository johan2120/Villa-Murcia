const express = require('express');
const router = express.Router();
const reservaController = require('../controllers/reserva.controller');


router.post('/', reservaController.create);


router.get('/', reservaController.getAll);  


router.put('/:id', reservaController.updateEstado);

module.exports = router;
