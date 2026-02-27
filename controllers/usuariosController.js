const { ejecutarConsulta } = require('../db');
const bcrypt = require('bcrypt');

const crearTablaUsuarios = async (req, res) => {
    try {
        const consulta = await ejecutarConsulta('select * from usuarios');
        res.json(consulta);
    } catch (error) {
        console.error('Error al cargar usuarios' + error);
    }
}

const agregarUsuario = async (req, res) => {
    try {
        const { nombre, username, password, rol } = req.body;
        const fecha = new Date().toISOString().split('T')[0];
        const salt = 10
        const passwordHasheada = await bcrypt.hash(password, salt);
        const consulta = `INSERT into usuarios (nombre,username,password,rol,activo,fecha_inicio) 
        VALUES ('${nombre}','${username}','${passwordHasheada}','${rol}',${0},'${fecha}')`;
        await ejecutarConsulta(consulta);
        res.redirect('/usuarios?status=success');
    } catch (error) {
        console.error('Hubo un error al insertar el usuario en la base de datos', error);
        res.redirect('/usuarios?status=error');
    }
}

const actualizarUsuario = async (req, res) => {
    try {
        const { idUsuario, nombre, username, rol } = req.body;
        const consulta = `UPDATE usuarios SET nombre='${nombre}',username='${username}',rol='${rol}' where idUsuario=${idUsuario}`;
        await ejecutarConsulta(consulta);
        res.redirect('/usuarios?status=actualizado');
    } catch (error) {
        console.error(error);
        res.redirect('/usuarios?status=noActualizado');
    };
}

const eliminarUsuario = async (req, res) => {
    try {
        const id = req.params.id;
        const consulta = `delete from usuarios where idUsuario=${id}`;
        ejecutarConsulta(consulta);
        res.redirect('/usuarios?status=eliminado');
    } catch (error) {
        console.error('Error al eliminar en la base de datos', error);
        res.redirect('/usuarios?status=noEliminado');
    }
}

module.exports = { crearTablaUsuarios, agregarUsuario, actualizarUsuario, eliminarUsuario }
