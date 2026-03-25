// ==========================
// DATOS INICIALES
// ==========================
let data = { menu: [] };

// CARGAR JSON
async function cargarJSON() {
  const local = localStorage.getItem("menuData");

  if (local) {
    data = JSON.parse(local);
  } else {
    const res = await fetch("menu.json");
    data = await res.json();
    saveData();
  }

  renderMenu();
}

cargarJSON();
// ==========================
// GUARDAR EN LOCALSTORAGE
// ==========================
function saveData() {
  localStorage.setItem("menuData", JSON.stringify(data));
}

// ==========================
// VALIDACIONES
// ==========================
function validarEnlace(enlace) {
  return enlace.startsWith("#") || enlace.startsWith("http");
}

function sanitizar(texto) {
  return texto.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ==========================
// RENDER MENÚ
// ==========================
function renderMenu() {
  const nav = document.getElementById("menu");
  nav.innerHTML = "";

  const ul = document.createElement("ul");

  data.menu.forEach(item => {
    ul.appendChild(createMenuItem(item));
  });

  nav.appendChild(ul);

  actualizarSelect();
}

// ==========================
// CREAR ITEM (RECURSIVO)
// ==========================
function createMenuItem(item) {
  const li = document.createElement("li");

  const a = document.createElement("a");
  a.textContent = item.nombre;
 a.href = item.enlace || "#";
a.target = "_blank";
a.rel = "noopener noreferrer";

 a.addEventListener("click", (e) => {
  if (item.submenu) {
    e.preventDefault();
    li.classList.toggle("open");
  }
});

  li.appendChild(a);

  // BOTONES CRUD
  const btnEdit = document.createElement("button");
  btnEdit.textContent = "Editar";
  btnEdit.onclick = () => cargarEdicion(item.id);

  const btnDelete = document.createElement("button");
  btnDelete.textContent = "Eliminar";
  btnDelete.onclick = () => eliminarItem(item.id);

  li.appendChild(btnEdit);
  li.appendChild(btnDelete);

  // SUBMENÚ
  if (item.submenu) {
    const subUl = document.createElement("ul");

    item.submenu.forEach(sub => {
      subUl.appendChild(createMenuItem(sub));
    });

    li.appendChild(subUl);
  }

  return li;
}

// ==========================
// BUSCAR ITEM
// ==========================
function buscarItem(id, lista = data.menu) {
  for (let item of lista) {
    if (item.id == id) return item;
    if (item.submenu) {
      let encontrado = buscarItem(id, item.submenu);
      if (encontrado) return encontrado;
    }
  }
  return null;
}

// ==========================
// ELIMINAR
// ==========================
function eliminarItem(id, lista = data.menu) {
  for (let i = 0; i < lista.length; i++) {
    if (lista[i].id == id) {
      lista.splice(i, 1);
      saveData();
      renderMenu();
      return;
    }
    if (lista[i].submenu) {
      eliminarItem(id, lista[i].submenu);
    }
  }

  if (data.menu.length === 1) {
  alert("Debe existir al menos un elemento en el menú");
  return;
}
}

// ==========================
// EDITAR
// ==========================
function cargarEdicion(id) {
  const item = buscarItem(id);

  document.getElementById("editId").value = item.id;
  document.getElementById("nombre").value = item.nombre;
  document.getElementById("enlace").value = item.enlace || "";
}

// ==========================
// ACTUALIZAR SELECT (PADRE)
// ==========================
function actualizarSelect() {
  const select = document.getElementById("parent");
  select.innerHTML = '<option value="">Menú principal</option>';

  function agregarOpciones(lista, nivel = 0) {
    lista.forEach(item => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = "-".repeat(nivel) + " " + item.nombre;
      select.appendChild(option);

      if (item.submenu) {
        agregarOpciones(item.submenu, nivel + 1);
      }
    });
  }

  agregarOpciones(data.menu);
}

// ==========================
// AGREGAR / EDITAR
// ==========================
document.getElementById("formMenu").addEventListener("submit", function(e) {
  e.preventDefault();

  const id = document.getElementById("editId").value;
  let nombre = sanitizar(document.getElementById("nombre").value);
  let enlace = document.getElementById("enlace").value;
  const parentId = document.getElementById("parent").value;

  if (!validarEnlace(enlace)) {
    alert("Enlace inválido");
    return;
  }

  if (id) {
    // EDITAR
    const item = buscarItem(id);
    item.nombre = nombre;
    item.enlace = enlace;
  } else {
    // CREAR
    const nuevo = {
      id: Date.now(),
      nombre,
      enlace
    };

    if (parentId) {
      const padre = buscarItem(parentId);
      if (!padre.submenu) padre.submenu = [];
      padre.submenu.push(nuevo);
    } else {
      data.menu.push(nuevo);
    }
  }

  saveData();
  renderMenu();
  this.reset();
});

// ==========================
// INICIALIZAR
// ==========================
renderMenu();

async function resetMenu() {
  if (!confirm("¿Seguro que quieres restaurar el menú original?")) return;

  const res = await fetch("menu.json");
  data = await res.json();

  localStorage.removeItem("menuData");

  saveData();
  renderMenu();
}