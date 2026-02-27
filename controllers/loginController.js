// controllers/authController.js
const { ejecutarConsulta } = require('../db');
const bcrypt = require('bcrypt');


//funcion toma el texto plano lo compara con el hash de la base de datos y retorna true o false
async function autenticarUsuario(usuario, passwordPlano) {
    try {
        const sqlBusqueda = `SELECT idUsuario, nombre, password, rol FROM usuarios WHERE username = '${usuario}';`;
        const resultado = await ejecutarConsulta(sqlBusqueda);

        if (resultado.length === 1) {
            const usuarioBD = resultado[0];
            const coinciden = await bcrypt.compare(passwordPlano, usuarioBD.password);

            if (coinciden) {
                return {
                    idUsuario: usuarioBD.idUsuario,
                    nombre: usuarioBD.nombre,
                    rol: usuarioBD.rol
                };
            }
        }
        return null;

    } catch (error) {
        console.error("Error al autenticar en el controlador:", error);
        throw new Error("Error interno al verificar las credenciales.");
    }PageRevealEvent
}

module.exports = {
    autenticarUsuario
};