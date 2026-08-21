MINI FRONTEND - CRUD BACKEND SPRING BOOT

Este frontend fue creado específicamente para probar el proyecto projectD1Campuslands.

REQUISITOS
- Backend Spring Boot ejecutándose en http://localhost:8080
- MySQL configurado según application.properties
- Navegador
- VS Code + Live Server (recomendado)

COMO EJECUTAR
1. Abre el proyecto backend y levántalo normalmente con Maven/Spring Boot.
2. Abre esta carpeta "mini-frontend-crud" en VS Code.
3. Ejecuta index.html con Live Server.
4. La dirección esperada es:
   http://127.0.0.1:5500
   o
   http://localhost:5500
5. Inicia sesión con:
   Usuario: admin
   Contraseña: 1234

FUNCIONALIDADES
PRODUCTOS
- Crear
- Listar
- Buscar por nombre
- Editar
- Eliminar

VENTAS
- Crear
- Listar
- Editar
- Eliminar

DETALLES DE VENTA
- Crear
- Listar
- Editar
- Eliminar

AUTENTICACIÓN
El frontend obtiene el JWT desde POST /auth/login y lo envía automáticamente como:
Authorization: Bearer <token>

ENDPOINTS UTILIZADOS
POST   /auth/login

POST   /api/producto
GET    /api/producto
GET    /api/producto/{id}
GET    /api/producto/buscarPorNombre?nombre=...
PUT    /api/producto/{id}
DELETE /api/producto/{id}

POST   /api/venta
GET    /api/venta
GET    /api/venta/{id}
PUT    /api/venta/{id}
DELETE /api/venta/{id}

POST   /api/detalle
GET    /api/detalle
GET    /api/detalle/{id}
PUT    /api/detalle/{id}
DELETE /api/detalle/{id}

NOTA
El backend permite CORS solamente para:
- http://127.0.0.1:5500
- http://localhost:5500

Por eso es importante abrir el frontend con Live Server en el puerto 5500 y no directamente con file://.
