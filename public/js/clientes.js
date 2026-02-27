document.addEventListener('DOMContentLoaded', () => {
    cargarTabla();
    buscarProducto();
});

async function cargarTabla() {
    try {
        const respuesta = await fetch('/api/clientes');
        const productos = await respuesta.json();

        const cuerpoTabla = document.getElementById('tabla-clientes');

        cuerpoTabla.innerHTML = "";
        productos.forEach(p => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
    <th scope="row">${p.idCliente}</th>
    <td>${p.nombre}</td>
    <td>${p.rfc}</td>
    <td>${p.telefono}</td>
    <td>${p.email}</td>
    <td>
        <button class="btn btn-warning btn-sm" 
            onclick="abrirModalEditar(${p.idCliente}, '${p.nombre}', '${p.rfc}', '${p.telefono}', '${p.email}')">
            Editar
        </button>
        <button class="btn btn-danger btn-sm" 
            onclick="confirmarEliminar(${p.idCliente})"> 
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
        const texto = e.target.value.toLowerCase();
        const filas = document.querySelectorAll('#tabla-clientes tr'); 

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

function abrirModalEditar(id,nom,rfc,tel,email){
    document.getElementById('edit_id').value = id;
    document.getElementById('edit_nombre').value = nom;
    document.getElementById('edit_rfc').value = rfc;
    document.getElementById('edit_telefono').value = tel;
    document.getElementById('edit_email').value = email;

    const modalEditar = new bootstrap.Modal(document.getElementById('modalEditar'));
    modalEditar.show();
}

function confirmarEliminar(id) {
    Swal.fire({
        title: '¿Estás seguro?',
        text: "¡No podrás revertir esto! Se eliminará el cliente #" + id,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#6c757d',
        confirmButtonText: 'Sí, eliminarlo',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            window.location.href = `/eliminarCliente/${id}`;
        }
    });
}