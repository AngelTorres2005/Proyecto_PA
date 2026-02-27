const express = require('express');
const router = express.Router();
const { autenticarUsuario } = require('../controllers/loginController');

//TOMA LA SOLICITUD ENVIADA DESDE EL LOGIN Y GENERA LA LOGICA
router.post('/login', async (req, res) => {
    const { txtUsuario, txtPassword } = req.body;

    if (!txtUsuario || !txtPassword) {
        console.warn(`[LOGIN FALLIDO - CAMPOS VACÍOS]`);
        return res.render('login');
    }
    try {
        const usuarioAutenticado = await autenticarUsuario(txtUsuario, txtPassword);
        if (usuarioAutenticado) {
            //se guardan las sesiones para usarlas posteriormente en la venta
            req.session.idUsuario = usuarioAutenticado.idUsuario;
            req.session.nombre = usuarioAutenticado.nombre;
            req.session.rol = usuarioAutenticado.rol;
            console.log(usuarioAutenticado.rol);
            
            return res.redirect('/nueva_venta');
        } else {
            console.error(`[LOGIN FALLIDO - CREDENCIALES] Intento con usuario: ${txtUsuario}`);
            return res.render('login');
        }
    } catch (error) {
        console.error("[ERROR INTERNO DE LOGIN]", error.message);
        return res.render('login');
    }
});

router.get('/login', function (req, res) {
    console.log('Ruta login GET accedida.');
    res.render('login');
});


module.exports = router;