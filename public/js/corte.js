document.addEventListener('DOMContentLoaded', () => {
    cargarGrafica();
    llenartabla();
});

async function cargarGrafica() {
    const res = await fetch('/corteGrafica'); // Tu ruta del backend
    const datosVenta = await res.json();

    const etiquetas = datosVenta.map(item => item.nombre);
    const valores = datosVenta.map(item => item.totalVendido);

    const ctx = document.getElementById('graficaVentas').getContext('2d');
    new Chart(ctx, {
        type: 'bar', //'line', 'pie', 'doughnut'
        data: {
            labels: etiquetas,
            datasets: [{
                label: 'Productos más vendidos del dia',
                data: valores,
                backgroundColor: 'rgba(255, 169, 197, 0.5)',
                borderColor: 'rgba(255, 169, 197, 1)',
                borderWidth: 1
            }]
        },
        options: {
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}
async function generarCorte() {
    const confirmar = await Swal.fire({
        title: '¿Estás seguro?',
        text: "Esto borrará las ventas del día para iniciar un nuevo ciclo.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, cerrar día',
        cancelButtonText: 'Cancelar'
    });

    if (!confirmar.isConfirmed) return;

    try {
        const res = await fetch('/generarCorte');
        console.log("Estatus del servidor:", res.status); // Esto te dirá si es 200, 404 o 500
        const datos = await res.json();
        console.log("Datos recibidos:", datos); // Aquí verás el error de "No hay ventas"

        if (datos.success) {
            generarCortePdf(datos);
            Swal.fire('Corte Exitoso', 'El PDF ah sido generado.', 'success');
        }
    } catch (error) {
        Swal.fire('Error', 'Ocurrió un problema al procesar el cierre.', 'error');
    }
}
function generarCortePdf(datos) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.setTextColor(255, 169, 197); // Tu color rosa #ffa9c5
    doc.text('Papelería Abby - Reporte de Ventas Diarias', 14, 20);

    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Fecha de corte: ${datos.fecha}`, 14, 30);

    const columnas = ["Producto", "Cant.", "Precio Unit.", "Subtotal"];
    const filas = datos.productos.map(p => [
        p.nombre,
        p.cantidad_total,
        `$${p.precio_venta.toFixed(2)}`,
        `$${p.total_producto.toFixed(2)}`
    ]);

    doc.autoTable({
        startY: 40,
        head: [columnas],
        body: filas,
        headStyles: { fillColor: [255, 169, 197] }, // Rosa de tu marca
        theme: 'striped'
    });

    const finalY = doc.lastAutoTable.finalY + 10;
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Total Ventas: $${datos.resumen.total_ventas.toFixed(2)}`, 14, finalY);
    doc.text(`Ganancia Estimada: $${datos.resumen.ganancia_bruta.toFixed(2)}`, 14, finalY + 7);

    doc.save(`Corte_Detallado_${datos.fecha}.pdf`);
}

async function llenartabla() {
    try {
        const res = await fetch('/llenarTablaDeCortes');
        const datos = await res.json();
        datos.forEach(element => {

        });
    } catch (error) {
        console.error('Error al generar la tabla', error);
    }
}