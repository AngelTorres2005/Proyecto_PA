const express = require('express');
const router = express.Router();
const nuevaVentaController = require('../controllers/nuevaVentaController');

router.get('/api/nuevaVentaProductos', nuevaVentaController.crearTablaProductos);

router.get('/clientesSelect', nuevaVentaController.agregarClientesSelect);

router.post('/finalizarVenta', nuevaVentaController.finalizarVenta);

router.get('/obtenerDatosTicket/:idVenta', nuevaVentaController.obtenerDatosTicket)

module.exports = router;