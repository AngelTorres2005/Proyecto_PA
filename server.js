//CREACION DEL SERVIDOR, RUTAS.
const express = require('express');
const path = require('path');
const { verificarSesion,verificarSesionAdministrador } = require('./middlewares/auth');
const authRouter = require('./routes/loginRoutes');
const productoRoutes = require('./routes/productoRoutes');
const clientesRoutes = require('./routes/clientesRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');
const nuevaVentaRoutes = require('./routes/nuevaVentaRoutes');
const corteRoutes = require('./routes/corteRoutes');

//SERVIDOR
const app = express();

//SESSION PARA LAS RUTAS 
const session = require('express-session');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
    secret: 'Aggtcraft1',
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: false,
        maxAge: 3600000
    }
}));

//RUTAS
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
const dbPath = path.join(__dirname, 'papeleria.db');
app.use(express.static(path.join(__dirname, 'public')));
app.use('/node_modules', express.static(path.join(__dirname, 'node_modules')));
app.use(authRouter);

app.get('/', function (req, res) {
    console.log('Ruta raíz accedida: http://localhost:3000');
    res.render('login');
});

//RUTAS GET
app.get('/clientes', function (req, res) { res.render('clientes'); });
app.get('/corte', verificarSesionAdministrador, function (req, res) { res.render('corte'); });
app.get('/nueva_venta', verificarSesion, (req, res) => {
    res.render('nueva_venta', {
        idUsuario: req.session.idUsuario,
        nombre: req.session.nombre,
        rol: req.session.rol
    });
});
app.get('/productos', verificarSesionAdministrador, function (req, res) { res.render('productos'); });
app.get('/usuarios', verificarSesionAdministrador, function (req, res) { res.render('usuarios'); });

//RUTAS GET PERO DE CARPETA ROUTES
app.use(productoRoutes);
app.use(clientesRoutes);
app.use(usuariosRoutes);
app.use(nuevaVentaRoutes);
app.use(corteRoutes);

module.exports = app;

//INICIAR SERVIDOR
app.listen(3000, function () {
    console.log('Servidor creado correctamente: http://localhost:3000');
});
