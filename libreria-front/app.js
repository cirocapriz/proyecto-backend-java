const API_URL = "http://localhost:8080/api";
let librosCache = [];
let carrito = [];

// Navegación entre secciones
document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".seccion").forEach((s) => s.classList.remove("activa"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.target).classList.add("activa");

    if (btn.dataset.target === "sec-historial") {
      cargarHistorial();
    }
  });
});

async function cargarLibros(filtroTexto = "") {
  const url = filtroTexto
    ? `${API_URL}/productos?buscar=${encodeURIComponent(filtroTexto)}`
    : `${API_URL}/productos`;

  const res = await fetch(url);
  const libros = await res.json();

  if (!filtroTexto) {
    librosCache = libros;
    actualizarInicio();
    actualizarCategorias();
  }

  renderizarCatalogo(libros, "catalogo");
}

function actualizarInicio() {
  document.getElementById("resumen-total").textContent = librosCache.length;
  const bajos = librosCache.filter((l) => l.stock <= 2);
  const contenedor = document.getElementById("alertas-stock");

  if (bajos.length === 0) {
    contenedor.innerHTML = `<p>Todo el catálogo tiene stock cómodo.</p>`;
  } else {
    contenedor.innerHTML = `
      <div class="alerta-stock">
        <strong>Alerta de stock bajo (2 o menos unidades):</strong>
        <ul>${bajos.map((l) => `<li>${l.titulo} — Stock actual: ${l.stock}</li>`).join("")}</ul>
      </div>
    `;
  }
}

function actualizarCategorias() {
  const select = document.getElementById("select-categoria");
  const valorActual = select.value;
  const categorias = [...new Set(librosCache.map((l) => l.categoria).filter(Boolean))];

  select.innerHTML = `<option value="">Todas las categorías</option>` +
    categorias.map((c) => `<option value="${c}">${c}</option>`).join("");

  select.value = valorActual;
  renderizarPorCategoria();
}

document.getElementById("select-categoria").addEventListener("change", renderizarPorCategoria);

function renderizarPorCategoria() {
  const cat = document.getElementById("select-categoria").value;
  const filtrados = cat ? librosCache.filter((l) => l.categoria === cat) : librosCache;
  renderizarCatalogo(filtrados, "catalogo-categoria", false);
}

function renderizarCatalogo(lista, idContenedor, mostrarAdmin = true) {
  const contenedor = document.getElementById(idContenedor);
  contenedor.innerHTML = "";

  if (!lista || lista.length === 0) {
    contenedor.innerHTML = "<p>No hay libros para mostrar.</p>";
    return;
  }

  lista.forEach((libro) => {
    const div = document.createElement("div");
    div.className = "card";
    const imgHtml = libro.imagenUrl
      ? `<img src="${libro.imagenUrl}" alt="${libro.titulo}" onerror="this.style.display='none'" />`
      : "";

    div.innerHTML = `
      <div>
        ${imgHtml}
        <small>ID: ${libro.id} | ${libro.categoria || "Sin categoría"}</small>
        <h3>${libro.titulo}</h3>
        <p><strong>Autor:</strong> ${libro.autor}</p>
        ${libro.descripcion ? `<p>${libro.descripcion}</p>` : ""}
        <p><strong>Precio:</strong> $${Number(libro.precio).toFixed(2)}</p>
        <p><strong>Stock:</strong> ${libro.stock}</p>
      </div>
      <div class="acciones">
        <button ${libro.stock <= 0 ? "disabled" : ""} onclick="agregarAlCarrito(${libro.id})">
          Agregar al carrito
        </button>
        ${mostrarAdmin ? `
          <button type="button" onclick="prepararEdicion(${libro.id})">Editar</button>
          <button type="button" onclick="eliminarLibro(${libro.id})">Eliminar</button>
        ` : ""}
      </div>
    `;
    contenedor.appendChild(div);
  });
}

function prepararEdicion(id) {
  const libro = librosCache.find((l) => l.id === id);
  if (!libro) return;

  document.getElementById("libro-id").value = libro.id;
  document.getElementById("titulo").value = libro.titulo || "";
  document.getElementById("autor").value = libro.autor || "";
  document.getElementById("categoria").value = libro.categoria || "";
  document.getElementById("precio").value = libro.precio ?? 0;
  document.getElementById("stock").value = libro.stock ?? 0;
  document.getElementById("imagenUrl").value = libro.imagenUrl || "";
  document.getElementById("descripcion").value = libro.descripcion || "";
  document.getElementById("btn-guardar-libro").textContent = "Actualizar libro";
  document.getElementById("btn-cancelar-edicion").style.display = "inline-block";
}

document.getElementById("btn-cancelar-edicion").addEventListener("click", resetearFormulario);

function resetearFormulario() {
  document.getElementById("form-libro").reset();
  document.getElementById("libro-id").value = "";
  document.getElementById("btn-guardar-libro").textContent = "Guardar libro";
  document.getElementById("btn-cancelar-edicion").style.display = "none";
}

document.getElementById("form-libro").addEventListener("submit", async (e) => {
  e.preventDefault();
  const id = document.getElementById("libro-id").value;

  const payload = {
    titulo: document.getElementById("titulo").value.trim(),
    autor: document.getElementById("autor").value.trim(),
    categoria: document.getElementById("categoria").value.trim(),
    precio: parseFloat(document.getElementById("precio").value),
    stock: parseInt(document.getElementById("stock").value, 10),
    imagenUrl: document.getElementById("imagenUrl").value.trim(),
    descripcion: document.getElementById("descripcion").value.trim(),
  };

  const url = id ? `${API_URL}/productos/${id}` : `${API_URL}/productos`;
  const method = id ? "PUT" : "POST";

  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    resetearFormulario();
    await cargarLibros();
  } else {
    const err = await res.json().catch(() => ({}));
    alert(err.mensaje || "Error al guardar el libro");
  }
});

async function eliminarLibro(id) {
  if (!confirm(`¿Seguro que querés eliminar el libro con ID ${id}?`)) return;
  const res = await fetch(`${API_URL}/productos/${id}`, { method: "DELETE" });
  if (res.ok) {
    await cargarLibros();
  } else {
    alert("No se pudo eliminar el libro.");
  }
}

document.getElementById("btn-buscar-texto").addEventListener("click", () => {
  const texto = document.getElementById("buscar-texto").value.trim();
  cargarLibros(texto);
});

document.getElementById("btn-buscar-id").addEventListener("click", async () => {
  const id = document.getElementById("buscar-id").value.trim();
  if (!id) return;
  const res = await fetch(`${API_URL}/productos/${id}`);
  if (res.ok) {
    const libro = await res.json();
    renderizarCatalogo([libro], "catalogo");
  } else {
    renderizarCatalogo([], "catalogo");
  }
});

document.getElementById("btn-limpiar-filtro").addEventListener("click", () => {
  document.getElementById("buscar-texto").value = "";
  document.getElementById("buscar-id").value = "";
  cargarLibros();
});

function agregarAlCarrito(productoId) {
  const libro = librosCache.find((l) => l.id === productoId);
  if (!libro || libro.stock <= 0) return;

  const item = carrito.find((i) => i.productoId === productoId);
  if (item) {
    if (item.cantidad >= libro.stock) {
      alert("No podés agregar más unidades que el stock disponible.");
      return;
    }
    item.cantidad += 1;
  } else {
    carrito.push({
      productoId: libro.id,
      titulo: libro.titulo,
      precio: libro.precio,
      cantidad: 1,
    });
  }
  renderizarCarrito();
}

function renderizarCarrito() {
  const lista = document.getElementById("lista-carrito");
  const totalSpan = document.getElementById("total-carrito");
  document.getElementById("contador-carrito").textContent =
    carrito.reduce((acc, i) => acc + i.cantidad, 0);

  lista.innerHTML = "";
  let total = 0;

  carrito.forEach((item, idx) => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    const li = document.createElement("li");
    li.innerHTML = `
      ${item.titulo} — Cantidad: ${item.cantidad} — Subtotal: $${subtotal.toFixed(2)}
      <button type="button" onclick="quitarItemCarrito(${idx})">Quitar</button>
    `;
    lista.appendChild(li);
  });

  totalSpan.textContent = total.toFixed(2);
}

function quitarItemCarrito(idx) {
  carrito.splice(idx, 1);
  renderizarCarrito();
}

document.getElementById("btn-vaciar-carrito").addEventListener("click", () => {
  carrito = [];
  renderizarCarrito();
});

document.getElementById("btn-comprar").addEventListener("click", async () => {
  const msg = document.getElementById("mensaje-pedido");
  const usuarioId = parseInt(document.getElementById("usuario-id").value, 10);

  if (carrito.length === 0) {
    msg.textContent = "Agregá al menos un libro antes de realizar el pedido.";
    return;
  }

  const payload = {
    usuarioId,
    items: carrito.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })),
  };

  const res = await fetch(`${API_URL}/pedidos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (res.ok) {
    msg.textContent = `Pedido #${data.id} registrado en estado ${data.estado}. Total: $${Number(data.total).toFixed(2)}`;
    carrito = [];
    renderizarCarrito();
    await cargarLibros();
  } else {
    msg.textContent = data.mensaje || "Error al procesar el pedido.";
  }
});

document.getElementById("btn-cargar-historial").addEventListener("click", cargarHistorial);

async function cargarHistorial() {
  const usuarioId = document.getElementById("historial-usuario-id").value || 1;
  const res = await fetch(`${API_URL}/usuarios/${usuarioId}/pedidos`);
  const pedidos = await res.json();
  const cont = document.getElementById("lista-historial");

  if (!pedidos || pedidos.length === 0) {
    cont.innerHTML = "<p>No hay pedidos registrados para este usuario.</p>";
    return;
  }

  cont.innerHTML = pedidos.map((p) => `
    <div class="pedido-box">
      <strong>Pedido #${p.id}</strong> — Estado: <strong>${p.estado}</strong> — Total: <strong>$${Number(p.total).toFixed(2)}</strong><br/>
      <small>Fecha: ${p.fecha || "-"}</small>
      <ul>
        ${(p.items || []).map((it) => `
          <li>${it.libro ? it.libro.titulo : "Libro"} x ${it.cantidad} ($${Number(it.subtotal).toFixed(2)})</li>
        `).join("")}
      </ul>
    </div>
  `).join("");
}

cargarLibros();