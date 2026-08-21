/* ============================================================
   ATELIER · GESTIÓN DE PROFESIONES — lógica de la aplicación
   Mantiene los mismos endpoints del backend original:
     POST   /auth/login
     GET    /api/producto
     GET    /api/producto/{id}
     POST   /api/producto
     PUT    /api/producto/{id}
     DELETE /api/producto/{id}
   ============================================================ */

const API_BASE = "http://localhost:8080";

// ---------- Referencias DOM ----------
const loginView = document.getElementById("loginView");
const dashboard = document.getElementById("dashboard");
const loginForm = document.getElementById("loginForm");
const loginBtn = document.getElementById("loginBtn");
const sessionBadge = document.getElementById("sessionBadge");
const sessionLabel = document.getElementById("sessionLabel");
const logoutBtn = document.getElementById("logoutBtn");

const gridWrapper = document.getElementById("gridWrapper");
const refreshBtn = document.getElementById("refreshBtn");
const newItemBtn = document.getElementById("newItemBtn");
const lookupBtn = document.getElementById("lookupBtn");
const getIdInput = document.getElementById("getId");

const overlay = document.getElementById("overlay");
const sidePanel = document.getElementById("sidePanel");
const closePanelBtn = document.getElementById("closePanelBtn");
const itemForm = document.getElementById("itemForm");
const panelTitle = document.getElementById("panelTitle");
const saveBtn = document.getElementById("saveBtn");

const toastStack = document.getElementById("toastStack");

// ---------- Toasts (reemplazo de alert()) ----------
function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="dot"></span><span>${escapeHtml(message)}</span>`;
    toastStack.appendChild(toast);
    setTimeout(() => {
        toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
        toast.style.opacity = "0";
        toast.style.transform = "translateX(24px)";
        setTimeout(() => toast.remove(), 300);
    }, 3800);
}

function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = String(str);
    return div.innerHTML;
}

// ---------- Sesión ----------
function getToken() {
    return localStorage.getItem("token");
}

function setSessionUI() {
    const token = getToken();
    if (token) {
        sessionBadge.classList.add("is-active");
        sessionLabel.textContent = "Sesión activa";
        logoutBtn.style.display = "inline";
        loginView.style.display = "none";
        dashboard.classList.add("is-visible");
        loadProductos();
    } else {
        sessionBadge.classList.remove("is-active");
        sessionLabel.textContent = "Sesión no iniciada";
        logoutBtn.style.display = "none";
        loginView.style.display = "flex";
        dashboard.classList.remove("is-visible");
    }
}

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("token");
    showToast("Sesión cerrada", "info");
    setSessionUI();
});

// ---------- Login ----------
loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (!username || !password) {
        showToast("Completa usuario y contraseña", "error");
        return;
    }

    setLoading(loginBtn, true, "Entrando...");

    fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
    .then(response => {
        if (!response.ok) throw new Error("Credenciales no válidas");
        return response.json();
    })
    .then(data => {
        localStorage.setItem("token", data.token);
        showToast("Login exitoso", "success");
        setSessionUI();
    })
    .catch(error => {
        localStorage.removeItem("token");
        showToast(error.message, "error");
    })
    .finally(() => setLoading(loginBtn, false, "Entrar"));
});

function setLoading(btn, isLoading, label) {
    btn.disabled = isLoading;
    btn.innerHTML = isLoading
        ? `<span class="spinner"></span> ${label}`
        : label;
}

// ---------- Fetch autenticado genérico ----------
function apiFetch(url, options = {}) {
    const token = getToken();

    if (!token) {
        showToast("Debes iniciar sesión primero", "error");
        return Promise.reject(new Error("No token"));
    }

    return fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + token,
            ...options.headers
        }
    }).then(response => {
        if (response.status === 401) {
            localStorage.removeItem("token");
            setSessionUI();
            throw new Error("Sesión expirada. Inicia sesión de nuevo.");
        }
        if (response.status === 403) {
            throw new Error("No tienes permisos para acceder.");
        }
        if (!response.ok) {
            throw new Error("Error en la petición");
        }
        if (response.status === 204) return null;
        return response.json().catch(() => null);
    });
}

// ---------- Render: skeleton / vacío / tarjetas ----------
function renderSkeleton() {
    gridWrapper.innerHTML = `
        <div class="skeleton-grid">
            ${Array(6).fill('<div class="skeleton-card"></div>').join("")}
        </div>`;
}

function renderEmpty() {
    gridWrapper.innerHTML = `
        <div class="state-panel glass">
            <div class="state-icon">🗂️</div>
            <h4>Aún no hay profesiones registradas</h4>
            <p>Crea la primera para comenzar a construir tu catálogo.</p>
            <button class="btn btn-primary" onclick="openPanel()">+ Nueva profesión</button>
        </div>`;
}

function renderError(message) {
    gridWrapper.innerHTML = `
        <div class="state-panel glass">
            <div class="state-icon">⚠️</div>
            <h4>No se pudo cargar el catálogo</h4>
            <p>${escapeHtml(message)}</p>
            <button class="btn btn-outline" onclick="loadProductos()">Reintentar</button>
        </div>`;
}

function renderGrid(items) {
    if (!items || items.length === 0) {
        renderEmpty();
        return;
    }

    gridWrapper.innerHTML = `<div class="card-grid">${
        items.map((item, i) => cardTemplate(item, i)).join("")
    }</div>`;
}

function cardTemplate(item, index) {
    const id = item.id ?? item.Id ?? "";
    const nombre = item.nombre ?? "Sin nombre";
    const descripcion = item.descripcion ?? "Sin descripción";
    const precioCompra = item.precioCompra ?? "—";
    const precioVenta = item.precioVenta ?? "—";
    const delay = Math.min(index * 0.05, 0.4);

    return `
    <div class="item-card glass" style="animation-delay:${delay}s">
        <span class="item-card-id">ID · ${escapeHtml(id)}</span>
        <h3>${escapeHtml(nombre)}</h3>
        <p>${escapeHtml(descripcion)}</p>
        <div class="price-row">
            <div class="price-tag buy">Compra<strong>${escapeHtml(precioCompra)}</strong></div>
            <div class="price-tag sell">Venta<strong>${escapeHtml(precioVenta)}</strong></div>
        </div>
        <div class="item-card-actions">
            <button class="btn btn-outline" onclick='editItem(${JSON.stringify(item).replace(/'/g, "&#39;")})'>Editar</button>
            <button class="btn btn-danger-ghost" onclick="deleteItem(${JSON.stringify(id)})">Eliminar</button>
        </div>
    </div>`;
}

// ---------- Cargar listado ----------
function loadProductos() {
    renderSkeleton();
    apiFetch(`${API_BASE}/api/producto`)
        .then(data => renderGrid(Array.isArray(data) ? data : (data ? [data] : [])))
        .catch(error => renderError(error.message));
}

refreshBtn.addEventListener("click", loadProductos);

// ---------- Buscar por ID ----------
lookupBtn.addEventListener("click", () => {
    const id = getIdInput.value;
    if (!id) {
        showToast("Ingresa un ID para buscar", "error");
        return;
    }
    renderSkeleton();
    apiFetch(`${API_BASE}/api/producto/${id}`)
        .then(data => renderGrid(data ? [data] : []))
        .catch(error => {
            renderError(error.message);
            showToast(error.message, "error");
        });
});

// ---------- Panel lateral (crear / editar) ----------
function openPanel(mode = "create") {
    overlay.classList.add("is-open");
    sidePanel.classList.add("is-open");
    panelTitle.textContent = mode === "edit" ? "Editar profesión" : "Nueva profesión";
}

function closePanel() {
    overlay.classList.remove("is-open");
    sidePanel.classList.remove("is-open");
    itemForm.reset();
    document.getElementById("itemId").value = "";
}

newItemBtn.addEventListener("click", () => {
    itemForm.reset();
    document.getElementById("itemId").value = "";
    openPanel("create");
});

closePanelBtn.addEventListener("click", closePanel);
overlay.addEventListener("click", closePanel);

function editItem(item) {
    document.getElementById("itemId").value = item.id ?? "";
    document.getElementById("nombre").value = item.nombre ?? "";
    document.getElementById("descripcion").value = item.descripcion ?? "";
    document.getElementById("precioCompra").value = item.precioCompra ?? "";
    document.getElementById("precioVenta").value = item.precioVenta ?? "";
    openPanel("edit");
}

// ---------- Crear / Actualizar ----------
itemForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const id = document.getElementById("itemId").value;
    const payload = {
        nombre: document.getElementById("nombre").value.trim(),
        descripcion: document.getElementById("descripcion").value.trim(),
        precioCompra: document.getElementById("precioCompra").value,
        precioVenta: document.getElementById("precioVenta").value
    };

    if (!payload.nombre) {
        showToast("El nombre es obligatorio", "error");
        return;
    }

    setLoading(saveBtn, true, "Guardando...");

    const request = id
        ? apiFetch(`${API_BASE}/api/producto/${id}`, { method: "PUT", body: JSON.stringify(payload) })
        : apiFetch(`${API_BASE}/api/producto`, { method: "POST", body: JSON.stringify(payload) });

    request
        .then(() => {
            showToast(id ? "Actualizado correctamente" : "Creado correctamente", "success");
            closePanel();
            loadProductos();
        })
        .catch(error => showToast(error.message, "error"))
        .finally(() => setLoading(saveBtn, false, "Guardar"));
});

// ---------- Eliminar ----------
function deleteItem(id) {
    if (!confirm("¿Eliminar esta profesión? Esta acción no se puede deshacer.")) return;

    apiFetch(`${API_BASE}/api/producto/${id}`, { method: "DELETE" })
        .then(() => {
            showToast("Eliminado correctamente", "success");
            loadProductos();
        })
        .catch(error => showToast(error.message, "error"));
}

// ---------- Init ----------
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePanel();
});

setSessionUI();
