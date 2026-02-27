const express = require('express');
const router = express.Router();
const clientesController = require('../controllers/clientesController');

router.get('/api/clientes', clientesController.crearTablaClientes);

router.post('/guardarCliente', clientesController.guardarCliente);

router.post('/actualizarCliente', clientesController.actualizarCliente);

router.get('/eliminarCliente/:id', clientesController.eliminarCliente);

module.exports = router;