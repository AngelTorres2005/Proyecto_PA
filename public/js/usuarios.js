document.addEventListener('DOMContentLoaded', () => {
    cargarTabla();
    buscarProducto();
});

async function cargarTabla() {
    try {
        const respuesta = await fetch('/api/usuarios');
        const productos = await respuesta.json();

        const cuerpoTabla = document.getElementById('tabla-usuarios');

        cuerpoTabla.innerHTML = "";
        productos.forEach(p => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
    <th scope="row">${p.idUsuario}</th>
    <td>${p.nombre}</td>
    <td>${p.username}</td>
    <td class="text-break" style="max-width: 150px; font-size: 0.85rem;">
        ${p.password}
    </td>
    <td>${p.rol}</td>
    <td>${p.activo}</td>
    <td>${p.fecha_inicio}</td>
    <td>
        <button class="btn btn-warning btn-sm" 
            onclick="abrirModalEditar(${p.idUsuario}, '${p.nombre}', '${p.username}', '${p.password}', '${p.rol}',
            '${p.activo}','${p.fecha_inicio}')">
            Editar
        </button>
        <button class="btn btn-danger btn-sm" 
            onclick="confirmarEliminar(${p.idUsuario})"> 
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
        const filas = document.querySelectorAll('#tabla-usuarios tr'); 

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

function abrirModalEditar(id,nombre,username,rol,activo){
    document.getElementById('edit_id').value = id;
    document.getElementById('edit_nombre').value = nombre;
    document.getElementById('edit_username').value = username;
    document.getElementById('edit_rol').value = rol;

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
            window.location.href = `/eliminarUsuario/${id}`;
        }
    });
}
