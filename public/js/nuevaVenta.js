document.addEventListener('DOMContentLoaded', () => {
    cargarTabla();
    buscarProducto();
    agregarClientesSelect();
    atajoFinalizarVenta();
});

async function cargarTabla() {
    try {
        const respuesta = await fetch('/api/nuevaVentaProductos');
        const productos = await respuesta.json();

        const cuerpoTabla = document.getElementById('tabla-catalogo-venta');

        cuerpoTabla.innerHTML = "";
        productos.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
    <td>${p.idProducto}</td>
    <td>
        <div class="fw-bold text-dark">${p.nombre}</div>
    </td>
    <td class="text-secondary small">${p.descripcion}</td>
    <td class="text-secondary small">${p.stock}</td>
    <td class="fw-bold text-primary">$${p.precio_venta}</td>
    <td>
        <div class="input-group input-group-sm" style="width: 140px;">
            <input type="number" class="form-control text-center" value="1" max="${p.stock}" min="1" id="cant_${p.idProducto}">
    <button class="btn btn-success d-flex align-items-center" type="button" 
    onclick="prepararAgregado(${p.idProducto}, '${p.nombre}', ${p.precio_venta}, ${p.stock})">
    <span class="me-1">+</span>
    </button>
        </div>
    </td>
`;
            cuerpoTabla.appendChild(tr);
        });
    } catch (error) {
        console.error("Error al llenar la tabla:", error);
    }
}
function buscarProducto() {
    document.getElementById('inputBusqueda').addEventListener('keyup', function (e) {
        const texto = e.target.value.toLowerCase();
        const filas = document.querySelectorAll('#tabla-catalogo-venta tr');

        filas.forEach(fila => {
            const id = fila.cells[0].textContent;
            const nombre = fila.cells[1].textContent.toLowerCase();
            const descripcion = fila.cells[2].textContent.toLowerCase();
            if (nombre.includes(texto) || descripcion.includes(texto) || id.includes(texto)) {
                fila.style.display = ''; // Mostrar
                fila.style.backgroundColor = '';
            } else {
                fila.style.display = 'none'; // Ocultar
            }
        });
    });
}

let carrito = []; // arreglo para guardar la venta

function prepararAgregado(id, nombre, precio, stock) {
    const cantidad = parseInt(document.getElementById(`cant_${id}`).value);

    if (cantidad > stock) {
        Swal.fire('Atención', `Solo tienes ${stock}, favor de agregar menos producto al carrito`, 'warning');
        return;
    } else {
        let precioTotal = precio * cantidad;
        const productoExistente = carrito.find(item => item.id === id);

        if (productoExistente) {
            if (productoExistente.cantidad + cantidad > stock) {
                Swal.fire('Atención', `Solo tienes ${stock}, favor de agregar menos producto`, 'warning');
                return;
            }
            productoExistente.cantidad += cantidad;
            productoExistente.precioTotal = (precio * productoExistente.cantidad).toFixed(2);
            actualizarFila(id, productoExistente.precioTotal, productoExistente.cantidad);
            actualizarTotal(precioTotal);
        } else {
            productoNuevo = { id, nombre, precioTotal, cantidad };
            carrito.push(productoNuevo);
            agregarACarrito(id, nombre, precioTotal, cantidad);
            actualizarTotal();
        }
    }
}

function agregarACarrito(id, nombre, precioTotal, cantidad) {
    const tablaCarrito = document.getElementById('lista-carrito');
    const fila = document.createElement('tr');
    fila.id = `fila_${id}`;
    fila.innerHTML = `
        <td class="text-primary small">${id}</td>
        <td class="text-secondary small">${nombre}</td>
        <td id="${id}_precioTotal" class="text-secondary small">${precioTotal}</td>
        <td id="${id}_cantidad" class="text-secondary small">${cantidad}</td>
        <td class="text-end">
        <button class="btn btn-outline-danger btn-sm border-0" 
                onclick="eliminarDelCarrito(${id})">
            <i class="bi bi-trash"></i> &times;
        </button>
    </td>
    `;
    tablaCarrito.appendChild(fila);
}

function actualizarFila(id, precioTotal, cantidad) {
    const celdaPrecio = document.getElementById(`${id}_precioTotal`);
    const celdaCantidad = document.getElementById(`${id}_cantidad`);

    celdaPrecio.textContent = precioTotal;
    celdaCantidad.textContent = cantidad;
}

function actualizarTotal() {
    const spanTotal = document.getElementById('totalVenta');
    let sumaCerrada = 0;
    carrito.forEach(producto => {
        sumaCerrada += parseFloat(producto.precioTotal);
    });
    spanTotal.textContent = "$" + sumaCerrada.toFixed(2);
}

function eliminarDelCarrito(id) {
    carrito = carrito.filter(item => item.id !== id);
    const fila = document.getElementById(`fila_${id}`);

    if (fila) {
        fila.remove();
    }
    actualizarTotal();
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: 'Producto eliminado',
        showConfirmButton: false,
        timer: 1500
    });
}

function abrirModalPago() {
    if (carrito.length === 0) {
        Swal.fire('Atención', 'El carrito está vacío', 'warning');
        return;
    }

    const totalActual = document.getElementById('totalVenta').textContent;
    const totalModal = document.getElementById('totalModal');
    const idUsuario = document.getElementById('usuario_actual_id').value;
    const nombreUsuario = document.getElementById('nombreUsuario').value;

    console.log(idUsuario, nombreUsuario);
    totalModal.textContent = totalActual;
    const modalPago = new bootstrap.Modal(document.getElementById('modalPago'));
    modalPago.show();
}

async function guardarVentaFinal() {
    const datosVenta = {
        idUsuario: parseInt(document.getElementById('usuario_actual_id').value),
        idCliente: parseInt(document.getElementById('selectCliente').value),
        total: parseFloat(document.getElementById('totalModal').textContent.replace('$', '')) || 0,
        pagoEfectivo: parseFloat(document.getElementById('pagoEfectivo').value),
        pagoTarjeta: parseFloat(document.getElementById('pagoTarjeta').value),
        tipoDePago: "",
        productos: carrito
    }

    if (datosVenta.pagoEfectivo + datosVenta.pagoTarjeta < datosVenta.total) {
        Swal.fire('Pago insuficiente', `Asegurate de poner suficiente en cada campo`, 'error')
        return;
    }

    if (datosVenta.pagoEfectivo == 0 && datosVenta.pagoTarjeta > 0) {
        datosVenta.tipoDePago = "Pago en tarjeta";
    } else if (datosVenta.pagoEfectivo > 0 && datosVenta.pagoTarjeta == 0) {
        datosVenta.tipoDePago = 'Pago en efectivo'
    } else if (datosVenta.pagoEfectivo > 0 && datosVenta.pagoTarjeta > 0) {
        datosVenta.tipoDePago = 'Pago mixto'
    }
    try {
        const respuesta = await fetch('/finalizarVenta', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datosVenta)
        });

        const resultado = await respuesta.json();
        let cambioCliente = (datosVenta.total - datosVenta.pagoEfectivo - datosVenta.pagoTarjeta);
        cambioCliente = cambioCliente * -1;
        cambioCliente = cambioCliente.toFixed(2);
        if (cambioCliente == 0) {
            cambioCliente = 0;
        }
        if (resultado.success) {
            Swal.fire({
                title: `¡Venta Guardada!, el cambio del cliente es de $${cambioCliente}`,
                text: "¿Deseas generar el ticket de venta?",
                icon: 'success',
                showCancelButton: true,
                confirmButtonColor: '#ffa9c5',
                cancelButtonColor: '#aaa',
                confirmButtonText: 'Sí, generar PDF',
                cancelButtonText: 'No, finalizar'
            }).then((result) => {
                if (result.isConfirmed) {
                    prepararTicket(resultado.idVenta);
                    setTimeout(() => {
                        location.reload();
                    }, 500);
                } else {
                    location.reload();
                }
            });
        }
    } catch (error) {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: 'Error al finalizar la venta' + error,
            showConfirmButton: false,
            timer: 1500
        });
    }
}
async function prepararTicket(idVenta) {
    const res = await fetch(`/obtenerDatosTicket/${idVenta}`);
    const datos = await res.json();

    if (!datos.length) return;

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({
        unit: 'mm',
        format: [80, 150]
    });

    const info = datos[0];

    doc.setFontSize(12);
    doc.text('PAPELERÍA ABBY', 40, 10, { align: 'center' });
    doc.setFontSize(8);
    doc.text(`Ticket: # ${info.idVenta}`, 10, 20);
    doc.text(`Fecha: ${new Date(info.fecha_venta).toLocaleDateString()}`, 10, 25);
    doc.text(`Atendió: ${info.nombreUsuario}`, 10, 30);
    doc.text(`Cliente: ${info.nombreCliente || 'Público General'}`, 10, 35);
    doc.text('------------------------------------------', 10, 38);

    const filas = datos.map(d => [d.producto, d.cantidad, `$${d.subtotal}`]);

    doc.autoTable({
        startY: 40,
        head: [['Prod', 'Cant', 'Sub']],
        body: filas,
        theme: 'plain',
        styles: { fontSize: 7 },
        columnStyles: { 0: { cellWidth: 30 } }
    });

    const finalY = doc.lastAutoTable.finalY + 5;
    doc.setFontSize(10);
    doc.text(`TOTAL: $${info.total.toFixed(2)}`, 10, finalY);
    doc.setFontSize(7);
    doc.text(`Pago: ${info.tipo_pago}`, 10, finalY + 5);
    doc.text('¡Gracias por su compra!', 40, finalY + 15, { align: 'center' });

    doc.save(`Ticket_Venta_${idVenta}.pdf`);
}

async function agregarClientesSelect() {
    try {
        const respuesta = await fetch('/clientesSelect');
        const clientes = await respuesta.json();

        const selectCliente = document.getElementById('selectCliente');
        selectCliente.innerHTML = '<option value="">Seleccione un cliente</option>';

        clientes.forEach(cliente => {
            let opcion = document.createElement('option');
            opcion.value = cliente.idCliente;
            opcion.textContent = cliente.nombre;
            selectCliente.appendChild(opcion);
        });
    } catch (error) {
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'error',
            title: 'Error al cargar clientes: ' + error.message,
            showConfirmButton: false,
            timer: 1500
        });
    }
}

function atajoFinalizarVenta() {
    window.addEventListener('keydown', function (event) {
        if (event.key.toLowerCase() === 'f') {
            const elementoActivo = document.activeElement.tagName;
            if (elementoActivo === 'INPUT' || elementoActivo === 'TEXTAREA') {
                return;
            }

            if (carrito.length === 0) {
                Swal.fire('Atención', 'El carrito está vacío', 'warning');
                return;
            }
            const totalActual = document.getElementById('totalVenta').textContent;
            const totalModal = document.getElementById('totalModal');
            const idUsuario = document.getElementById('usuario_actual_id').value;
            const nombreUsuario = document.getElementById('nombreUsuario').value;

            totalModal.textContent = totalActual;
            const modalPago = new bootstrap.Modal(document.getElementById('modalPago'));
            modalPago.show();
        }
    });
}