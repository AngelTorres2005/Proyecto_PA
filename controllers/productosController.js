const { ejecutarConsulta } = require('../db');

const crearTablaProductos = async (req, res) => {
    try {
        const productos = await ejecutarConsulta('SELECT * FROM productos');
        res.json(productos);
    } catch (error) {
        console.error("Error en API productos:", error);
        res.status(500).json({ error: "Error interno del servidor" });
    }
};
const guardarProducto = async (req, res) => {
    try {
        const {
            txtNombreProducto, txtCodigoBarras,
            txtDescripcion, txtPrecioCompra, txtPrecioVenta, txtStock
        } = req.body;
        const consulta = `INSERT INTO productos (nombre, descripcion, precio_venta, precio_compra, stock, codigo_barra) 
        VALUES ('${txtNombreProducto}', '${txtDescripcion}', ${txtPrecioVenta}, ${txtPrecioCompra}, ${txtStock}, '${txtCodigoBarras}')`;
        await ejecutarConsulta(consulta);
        res.redirect('/productos?status=success');
    } catch (error) {
        console.error("Error en la función guardarProducto:", error);
        res.redirect('/productos?status=error&msg=${mensajeError}');
    }
}
const actualizarProducto = async (req, res) => {
    try {
        const { idProducto, nombre, codigo_barra, descripcion, precio_venta, precio_compra, stock } = req.body;
        const consulta = `
        UPDATE productos SET nombre = 
        '${nombre}',descripcion='${descripcion}',
        precio_venta=${precio_venta},precio_compra=${precio_compra},
        stock=${stock},codigo_barra='${codigo_barra}' 
        where idProducto='${idProducto}'`;

        await ejecutarConsulta(consulta);

        res.redirect('/productos?status=actualizado');
    } catch (error) {
        console.error("Error en la función actualizarProducto:", error);
        res.redirect('/productos?status=noActualizado');
    }
}
const eliminarProducto = async (req, res) => {
    try {
        const id = req.params.id;
        const consulta = `DELETE from productos where idProducto=${id}`
        await ejecutarConsulta(consulta);
        res.redirect('/productos?status=eliminado')
    } catch (error) {
        console.error('Error en la funcion eliminarProducto');
        res.redirect('/productos?status=noEliminado')
    }
}
module.exports = {
    crearTablaProductos,
    guardarProducto,
    actualizarProducto,
    eliminarProducto
};