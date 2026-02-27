const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');

router.get('/api/usuarios', usuariosController.crearTablaUsuarios);

router.post('/agregarUsuario', usuariosController.agregarUsuario);

router.post('/actualizarUsuario', usuariosController.actualizarUsuario);

router.get('/eliminarUsuario/:id', usuariosController.eliminarUsuario);
module.exports = router;