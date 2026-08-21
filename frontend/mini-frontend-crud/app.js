const API = "http://localhost:8080";
let token = localStorage.getItem("jwt") || "";

const $ = id => document.getElementById(id);
const money = value => value == null ? "-" : Number(value).toLocaleString("es-CO",{style:"currency",currency:"COP"});
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));

function showToast(text, error=false){
  const t=$("toast"); t.textContent=text; t.style.background=error?"#991b1b":"#172033";
  t.classList.add("show"); setTimeout(()=>t.classList.remove("show"),2600);
}
function setAuthState(){
  $("loginCard").classList.toggle("hidden", !!token);
  $("app").classList.toggle("hidden", !token);
  $("statusText").textContent=token?"Autenticado":"Sin autenticar";
  $("statusDot").className="dot "+(token?"on":"off");
}
async function api(path, options={}){
  const headers = {"Content-Type":"application/json", ...(options.headers||{})};
  if(token) headers.Authorization=`Bearer ${token}`;
  const res=await fetch(API+path,{...options,headers});
  const text=await res.text();
  let data=null; try{data=text?JSON.parse(text):null}catch{data=text}
  if(!res.ok){
    if(res.status===401){token="";localStorage.removeItem("jwt");setAuthState();}
    throw new Error(typeof data==="string"?data:(data?.message||data?.error||`HTTP ${res.status}`));
  }
  return data;
}

$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault();
  try{
    const data=await api("/auth/login",{method:"POST",body:JSON.stringify({username:$("username").value,password:$("password").value})});
    token=data.token; localStorage.setItem("jwt",token); setAuthState();
    showToast("Sesión iniciada");
    await Promise.all([loadProductos(),loadVentas(),loadDetalles()]);
  }catch(err){$("loginMsg").textContent=err.message;$("loginMsg").className="message error";}
});

document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
  document.querySelectorAll(".tab,.tab-content").forEach(x=>x.classList.remove("active"));
  btn.classList.add("active"); $(btn.dataset.tab).classList.add("active");
}));

async function loadProductos(){
  try{renderProductos(await api("/api/producto"));}catch(e){showToast(e.message,true)}
}
function renderProductos(items){
  $("productosTable").innerHTML=items.length?`<table><thead><tr><th>ID</th><th>Nombre</th><th>Compra</th><th>Venta</th><th>Acciones</th></tr></thead><tbody>${
    items.map(p=>`<tr><td>${p.id}</td><td>${esc(p.nombre)}</td><td>${money(p.precioCompra)}</td><td>${money(p.precioVenta)}</td><td class="actions-cell"><button class="small edit" onclick='editProducto(${JSON.stringify(p)})'>Editar</button><button class="small delete" onclick="deleteProducto(${p.id})">Eliminar</button></td></tr>`).join("")
  }</tbody></table>`:`<div class="empty">No hay productos.</div>`;
}
async function buscarProductos(){
  const q=$("buscarProducto").value.trim();
  if(!q){return loadProductos()}
  try{renderProductos(await api("/api/producto/buscarPorNombre?nombre="+encodeURIComponent(q)))}catch(e){showToast(e.message,true)}
}
$("productoForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const id=$("productoId").value;
  const body={nombre:$("productoNombre").value,descripcion:$("productoDescripcion").value,precioCompra:Number($("precioCompra").value),precioVenta:Number($("precioVenta").value)};
  try{
    await api(id?`/api/producto/${id}`:"/api/producto",{method:id?"PUT":"POST",body:JSON.stringify(body)});
    showToast(id?"Producto actualizado":"Producto creado");resetProducto();loadProductos();
  }catch(err){showToast(err.message,true)}
});
function editProducto(p){
  $("productoId").value=p.id;$("productoNombre").value=p.nombre||"";
  $("productoDescripcion").value=p.descripcion||"";
  $("precioCompra").value=p.precioCompra;$("precioVenta").value=p.precioVenta;
  $("productoFormTitle").textContent="Editar producto #"+p.id;
}
function resetProducto(){ $("productoForm").reset();$("productoId").value="";$("productoFormTitle").textContent="Crear producto"; }
async function deleteProducto(id){if(!confirm("¿Eliminar producto #"+id+"?"))return;try{await api(`/api/producto/${id}`,{method:"DELETE"});showToast("Producto eliminado");loadProductos()}catch(e){showToast(e.message,true)}}

async function loadVentas(){
  try{renderVentas(await api("/api/venta"));}catch(e){showToast(e.message,true)}
}
function renderVentas(items){
  $("ventasTable").innerHTML=items.length?`<table><thead><tr><th>ID</th><th>Fecha</th><th>Total</th><th>Acciones</th></tr></thead><tbody>${
    items.map(v=>`<tr><td>${v.id}</td><td>${new Date(v.fecha).toLocaleString("es-CO")}</td><td>${money(v.total)}</td><td class="actions-cell"><button class="small edit" onclick='editVenta(${JSON.stringify(v)})'>Editar</button><button class="small delete" onclick="deleteVenta(${v.id})">Eliminar</button></td></tr>`).join("")
  }</tbody></table>`:`<div class="empty">No hay ventas.</div>`;
}
$("ventaForm").addEventListener("submit",async e=>{
  e.preventDefault();const id=$("ventaId").value;
  const fecha=new Date($("ventaFecha").value).toISOString();
  const body={fecha,total:Number($("ventaTotal").value)};
  try{await api(id?`/api/venta/${id}`:"/api/venta",{method:id?"PUT":"POST",body:JSON.stringify(body)});showToast(id?"Venta actualizada":"Venta creada");resetVenta();loadVentas()}catch(err){showToast(err.message,true)}
});
function editVenta(v){$("ventaId").value=v.id;$("ventaFecha").value=new Date(v.fecha).toISOString().slice(0,16);$("ventaTotal").value=v.total;$("ventaFormTitle").textContent="Editar venta #"+v.id}
function resetVenta(){$("ventaForm").reset();$("ventaId").value="";$("ventaFormTitle").textContent="Crear venta";setDefaultDate()}
async function deleteVenta(id){if(!confirm("¿Eliminar venta #"+id+"?"))return;try{await api(`/api/venta/${id}`,{method:"DELETE"});showToast("Venta eliminada");loadVentas()}catch(e){showToast(e.message,true)}}

async function loadDetalles(){
  try{renderDetalles(await api("/api/detalle"));}catch(e){showToast(e.message,true)}
}
function renderDetalles(items){
  $("detallesTable").innerHTML=items.length?`<table><thead><tr><th>ID</th><th>Venta</th><th>Producto</th><th>Cantidad</th><th>Subtotal</th><th>Acciones</th></tr></thead><tbody>${
    items.map(d=>`<tr><td>${d.id}</td><td>#${d.venta?.id??"-"}</td><td>#${d.producto?.id??"-"} ${esc(d.producto?.nombre??"")}</td><td>${d.cantidad}</td><td>${money(d.subtotal)}</td><td class="actions-cell"><button class="small edit" onclick='editDetalle(${JSON.stringify(d)})'>Editar</button><button class="small delete" onclick="deleteDetalle(${d.id})">Eliminar</button></td></tr>`).join("")
  }</tbody></table>`:`<div class="empty">No hay detalles.</div>`;
}
$("detalleForm").addEventListener("submit",async e=>{
  e.preventDefault();const id=$("detalleId").value;
  const body={ventaId:Number($("detalleVentaId").value),productoId:Number($("detalleProductoId").value),cantidad:Number($("detalleCantidad").value),subtotal:Number($("detalleSubtotal").value)};
  try{await api(id?`/api/detalle/${id}`:"/api/detalle",{method:id?"PUT":"POST",body:JSON.stringify(body)});showToast(id?"Detalle actualizado":"Detalle creado");resetDetalle();loadDetalles()}catch(err){showToast(err.message,true)}
});
function editDetalle(d){$("detalleId").value=d.id;$("detalleVentaId").value=d.venta?.id||"";$("detalleProductoId").value=d.producto?.id||"";$("detalleCantidad").value=d.cantidad;$("detalleSubtotal").value=d.subtotal;$("detalleFormTitle").textContent="Editar detalle #"+d.id}
function resetDetalle(){$("detalleForm").reset();$("detalleId").value="";$("detalleFormTitle").textContent="Crear detalle"}
async function deleteDetalle(id){if(!confirm("¿Eliminar detalle #"+id+"?"))return;try{await api(`/api/detalle/${id}`,{method:"DELETE"});showToast("Detalle eliminado");loadDetalles()}catch(e){showToast(e.message,true)}}

function setDefaultDate(){ $("ventaFecha").value=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16); }
setDefaultDate(); setAuthState();
if(token){loadProductos();loadVentas();loadDetalles();}
