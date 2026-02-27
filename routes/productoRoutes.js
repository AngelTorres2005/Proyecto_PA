// routes/productoRoutes.js
const express = require('express');
const router = express.Router();
const productoController = require('../controllers/productosController');

router.get('/api/productos', productoController.crearTablaProductos);
router.post('/guardarProducto', productoController.guardarProducto);
router.post('/actualizarProducto', productoController.actualizarProducto)
router.get('/eliminarProducto/:id',productoController.eliminarProducto);
module.exports = router;