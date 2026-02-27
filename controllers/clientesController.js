const { ejecutarConsulta } = require('../db');


const crearTablaClientes = async (req, res) => {
    try {
        const clientes = await ejecutarConsulta('select * from clientes');
        res.json(clientes);
    } catch (error) {
        console.error('Error al cargar los clientes', error);
        res.status(500).json('Error al cargar clientes, error de servidor');
    }
}

const guardarCliente = async (req, res) => {
    try {
        const { txtNombreCliente, txtRfcCliente, txtTelefono, txtEmail } = req.body;
        const consulta = `INSERT INTO clientes(nombre,rfc,telefono,email) VALUES('${txtNombreCliente}','${txtRfcCliente}',${txtTelefono},'${txtEmail}')`;
        res.redirect('/clientes?status=success');
        return await ejecutarConsulta(consulta);
    } catch (error) {
        console.error('Error al ejecutar la consulta' + error);
        res.redirect('/clientes?status=error');
    }
}

const actualizarCliente = async (req, res) => {
    try {
        const { nombre, rfc, telefono, email } = req.body;
        const consulta = `UPDATE clientes SET nombre='${nombre}',rfc='${rfc}', telefono=${telefono},email='${email}'`;
        await ejecutarConsulta(consulta);
        res.redirect('/clientes?status=actualizado');
    } catch (error) {
        res.redirect('/clientes?status=noActualizado');
        throw error;
    }
}

const eliminarCliente = async (req, res) => {
    try {
        const id = req.params.id;
        const consulta = `DELETE FROM clientes where idCliente=${id}`;
        await ejecutarConsulta(consulta);
        res.redirect('/clientes?status=eliminado');
    }
    catch (error) {
        console.error('error al ejecutar funcion eliminarCliente' + error);
        res.redirect('/clientes?status?noEliminado');
    }
}

module.exports = { crearTablaClientes, guardarCliente, actualizarCliente, eliminarCliente }