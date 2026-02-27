// Esta función se ejecuta al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    cargarTabla();
    buscarProducto();
});
async function cargarTabla() {
    try {
        const respuesta = await fetch('/api/productos');
        const productos = await respuesta.json();

        const cuerpoTabla = document.getElementById('tabla-cuerpo');

        cuerpoTabla.innerHTML = "";
        productos.forEach(p => {
            const tr = document.createElement('tr');
            const descLimpia = (p.descripcion || '').replace(/['"]/g, "").replace(/\n/g, " ");

            tr.innerHTML = `
        <th scope="row">${p.idProducto}</th>
        <td>${p.nombre}</td>
        <td class="text-truncate" style="max-width: 150px;">${descLimpia}</td>
        <td>$${p.precio_venta}</td>
        <td>$${p.precio_compra}</td>
        <td>${p.codigo_barra}</td>
        <td>${p.stock}</td>
        <td>
            <button class="btn btn-warning btn-sm" 
                onclick="abrirModalEditar(${p.idProducto}, '${p.nombre}', '${descLimpia}', ${p.precio_venta}, ${p.precio_compra}, ${p.stock}, '${p.codigo_barra}')">
                Editar
            </button>
            <button class="btn btn-danger btn-sm" 
                onclick="confirmarEliminar(${p.idProducto})">
                Eliminar
            </button>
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
        const texto = e.target.value.toLowerCase(); // a minusculas todo
        const filas = document.querySelectorAll('#tabla-cuerpo tr'); // Todas las filas de la tabla

        filas.forEach(fila => {
            // Obtenemos el texto de las columnas Nombre (celda 1) y Descripcion (celda 2)
            const id = fila.cells[0].textContent;
            const nombre = fila.cells[1].textContent.toLowerCase();
            const descripcion = fila.cells[2].textContent.toLowerCase();

            // Si el texto buscado está en el nombre o en la descripción, mostramos la fila
            if (nombre.includes(texto) || descripcion.includes(texto) || id.includes(texto)) {
                fila.style.display = ''; // Mostrar
                fila.style.backgroundColor = '';
            } else {
                fila.style.display = 'none'; // Ocultar
            }
        });
    });
}
function abrirModalEditar(id, nombre, desc, pVenta, pCompra, stock, codigo) {
    document.getElementById('edit_id').value = id;
    document.getElementById('edit_nombre').value = nombre;
    document.getElementById('edit_descripcion').value = desc;
    document.getElementById('edit_precioVenta').value = pVenta;
    document.getElementById('edit_precioCompra').value = pCompra;
    document.getElementById('edit_stock').value = stock;
    document.getElementById('edit_codigo').value = codigo;

    const modalEditar = new bootstrap.Modal(document.getElementById('modalEditar'));
    modalEditar.show();
}
function confirmarEliminar(id) {
    Swal.fire({
        title: '¿Estás seguro?',
        text: "¡No podrás revertir esto! Se eliminará el producto #" + id,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, eliminarlo',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            window.location.href = `/eliminarProducto/${id}`;
        }
    });
}