const express = require('express');
const router = express.Router();
const corteController = require('../controllers/corteController');

router.get('/corteGrafica', corteController.obtenerVentasGrafica);

router.get('/generarCorte', corteController.generarCorte);

router.get('/llenarTablaDeCortes', corteController.crearTablaCortes);

module.exports = router;
