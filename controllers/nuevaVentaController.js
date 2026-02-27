const { ejecutarConsulta } = require('../db');

const crearTablaProductos = async (req, res) => {
    try {
        const productos = await ejecutarConsulta('select idProducto,nombre,descripcion,precio_venta,stock from productos');
        res.json(productos);
    } catch (error) {
        console.error('Error al cargar los producto', error);
        res.status(500).json('Error al cargar productos, error de servidor');
    }
}

const agregarClientesSelect = async (req, res) => {
    try {
        const clientes = await ejecutarConsulta('Select idCliente,nombre from clientes;')
        res.json(clientes);
    } catch (error) {
        console.error('Error al hacer la consulta a la base de datos desde el controller', error);
        res.status(500).json('Error al hacer la consulta a la base de datos desde el controller', error);
    }
}

const finalizarVenta = async (req, res) => {
    const { idUsuario, idCliente, total, tipoDePago, productos } = req.body;
    
    try {
        const consultaVenta = `
            INSERT INTO ventas (fecha_venta, idUsuario, idCliente, total, tipo_pago) 
            VALUES (date('now','localtime'), ?, ?, ?, ?)
        `;

        const resultadoVenta = await ejecutarConsulta(consultaVenta, [idUsuario, idCliente, total, tipoDePago]);
        const idVentaGenerado = resultadoVenta.lastID; // Así se obtiene el ID en SQLite

        for (const prod of productos) {
            const precioUnitario = prod.precioTotal / prod.cantidad;

            const consultaDetalleVenta = `
                INSERT INTO detalle_venta (idVenta, idProducto, cantidad, precio_unitario, subtotal, fecha)
                VALUES (?, ?, ?, ?, ?, date('now'))
            `;
            await ejecutarConsulta(consultaDetalleVenta, [
                idVentaGenerado, 
                prod.id, 
                prod.cantidad, 
                precioUnitario, 
                prod.precioTotal
            ]);

            const actualizarStock = `UPDATE productos SET stock = stock - ? WHERE idProducto = ?`;
            await ejecutarConsulta(actualizarStock, [prod.cantidad, prod.id]);
        }

        res.json({ success: true, idVenta: idVentaGenerado });

    } catch (error) {
        console.error('Error al crear la venta:', error);
        res.status(500).json({ success: false, error: error.message });
    }
}
const obtenerDatosTicket = async (req, res) => {
    const { idVenta } = req.params;
    
    try {
        const consulta = `
            SELECT 
                v.idVenta, v.fecha_venta, v.total, v.tipo_pago,
                u.nombre AS nombreUsuario,
                c.nombre AS nombreCliente,
                p.nombre AS producto,
                dv.cantidad, dv.precio_unitario, dv.subtotal
            FROM ventas v
            LEFT JOIN usuarios u ON v.idUsuario = u.idUsuario 
            LEFT JOIN clientes c ON v.idCliente = c.idCliente
            JOIN detalle_venta dv ON v.idVenta = dv.idVenta
            JOIN productos p ON dv.idProducto = p.idProducto
            WHERE v.idVenta = ?
        `;
            
        const datos = await ejecutarConsulta(consulta, [idVenta]);
        
        if (datos.length === 0) {
            return res.status(404).json({ error: "Venta no encontrada" });
        }

        res.json(datos);
    } catch (error) {
        console.error('Error al obtener datos del ticket:', error);
        res.status(500).json({ error: error.message });
    }
};


module.exports = {
    obtenerDatosTicket,
    crearTablaProductos,
    agregarClientesSelect,
    finalizarVenta
}