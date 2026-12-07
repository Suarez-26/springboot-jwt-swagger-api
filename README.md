# ☕ API REST de Ventas y Productos — Spring Boot + JWT + Swagger

Práctica académica de backend construida con **Java, Spring Boot, Spring Security (JWT), Spring Data JPA y OpenAPI/Swagger 3** para gestionar **productos**, **ventas** y **detalles de venta**, junto con un cliente web en `frontend/`.

> **Versión canónica:** Esta es la versión más completa del ejercicio (incorpora anotaciones OpenAPI/Swagger en `AuthController`, `ProductoController`, `VentaController`, `DetalleVentaController` y reglas públicas para `/swagger-ui/**` y `/v3/api-docs/**` sobre la copia base privada `Review-Springboot`).

## 🧩 Módulos principales

- **Autenticación (`/auth/login`):** validación de credenciales y emisión de token JWT.
- **Productos (`/productos`):** CRUD completo y búsqueda por nombre (`/buscarPorNombre`).
- **Ventas (`/ventas`):** registro, consulta y filtros por monto mínimo y rango de fechas.
- **Detalle de venta (`/detalle-ventas`):** gestión de líneas asociadas a cada venta.
- **Documentación interactiva:** Swagger UI disponible en `/swagger-ui.html`.

## ⚙️ Configuración y ejecución local

1. Crea una base de datos MySQL local (por ejemplo `springbootD1_demo`).
2. Define las variables de entorno (o ajusta los valores por defecto en local sin versionar credenciales):
   ```bash
   export DB_URL="jdbc:mysql://localhost:3306/springbootD1_demo"
   export DB_USERNAME="root"
   export DB_PASSWORD="tu_password_local"
   ```
3. Ejecuta el proyecto con Maven Wrapper:
   ```bash
   ./mvnw spring-boot:run
   ```
   En Windows PowerShell:
   ```powershell
   .\mvnw.cmd spring-boot:run
   ```
4. Abre `http://localhost:8080/swagger-ui.html` para explorar los endpoints documentados.

---

📚 Forma parte del [índice de prácticas por tecnología](https://github.com/Suarez-26/Suarez-26/blob/main/PRACTICAS.md).
