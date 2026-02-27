const { asyncWrapProviders } = require('node:async_hooks');
const { ejecutarConsulta } = require('../db');

const obtenerVentasGrafica = async (req, res) => {
    try {
        const consulta = `
            SELECT p.nombre, SUM(dv.cantidad) as totalVendido
            FROM detalle_venta dv
            JOIN productos p ON dv.idProducto = p.idProducto
            GROUP BY p.nombre
            ORDER BY totalVendido DESC
            LIMIT 20
        `;
        const datos = await ejecutarConsulta(consulta);
        res.json(datos);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const generarCorte = async (req, res) => {
    try {
        const sqlProductos = `
            SELECT p.nombre, SUM(dv.cantidad) as cantidad_total, p.precio_venta, SUM(dv.subtotal) as total_producto
            FROM detalle_venta dv
            INNER JOIN productos p ON dv.idProducto = p.idProducto
            WHERE date(dv.fecha) = date('now', 'localtime')
            GROUP BY p.nombre, p.precio_venta
        `;

        const sqlTotales = `
            SELECT 
            IFNULL(SUM(dv.subtotal), 0) as total_ventas, 
            IFNULL(SUM(dv.cantidad * (p.precio_venta - p.precio_compra)), 0) as ganancia_bruta
            FROM detalle_venta dv
            INNER JOIN productos p ON dv.idProducto = p.idProducto
            WHERE date(dv.fecha) = date('now', 'localtime')
        `;

        const productosVendidos = await ejecutarConsulta(sqlProductos);
        const resultadoTotales = await ejecutarConsulta(sqlTotales);
        const totales = (resultadoTotales && resultadoTotales.length > 0) ? resultadoTotales[0] : { total_ventas: 0, ganancia_bruta: 0 };

        if (!productosVendidos || productosVendidos.length === 0) {
            return res.json({ success: false, error: 'No hay ventas registradas el día de hoy.' });
        }

        const idUsuario = req.session.idUsuario || 1;
        const nombreArchivo = `corte_${Date.now()}.pdf`;

        const sqlCorte = `
            INSERT INTO corte (fecha_corte, total_ventas, ganancia_bruta, id_usuario_cierre, corte_ruta)
            VALUES (date('now', 'localtime'), ?, ?, ?, ?)
        `;
        await ejecutarConsulta(sqlCorte, [totales.total_ventas, totales.ganancia_bruta, idUsuario, nombreArchivo]);

        res.json({
            success: true,
            productos: productosVendidos,
            resumen: totales,
            fecha: new Date().toLocaleDateString()
        });

    } catch (error) {
        console.error("Error en proceso de corte:", error);
        res.status(500).json({ success: false, error: "Error interno al procesar el cierre." });
    }
};

const crearTablaCortes = async (req, res) => {
    try {
        const consulta = `SELECT * FROM corte`;
        const cortes = await ejecutarConsulta(consulta);
        res.json(cortes);
    } catch (error) {
        console.error('Error al consultar en la base de datos', error);
        res.status(500).json({ error: error.message });
    }
};

module.exports = { obtenerVentasGrafica, generarCorte, crearTablaCortes }