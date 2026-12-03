# 📚 Sistema de Gestión de Librería
### Full Stack · Java · Spring Boot · MySQL · JavaScript

Aplicación web **Full Stack** para gestionar el catálogo de libros, el control de stock y el procesamiento de pedidos de una librería.

Integra una **API REST** desarrollada con Java y Spring Boot, persistencia en MySQL y una interfaz web construida con HTML, CSS y JavaScript.

---

## 🧰 Tecnologías utilizadas

| Área | Tecnologías |
|---|---|
| **Back-End** | Java, Spring Boot, Spring Web (API REST), Spring Data JPA / Hibernate |
| **Base de datos** | MySQL (`libreria_db`) |
| **Front-End** | HTML5, CSS3, JavaScript (Fetch API) |
| **Herramientas** | Visual Studio Code, MySQL Workbench, Git / GitHub |

---

## 🗂️ Estructura del proyecto

```text
proyecto-libreria-fullstack/
├── libreria-api/                  # Back-End en Spring Boot
│   └── src/main/java/com/techlab/libreria_api/
│       ├── productos/             # Entidad Libro, Repositorio, Servicio y Controlador REST
│       ├── pedidos/               # Pedido, LineaPedido, DTOs, Servicio y Controlador
│       └── excepciones/           # StockInsuficienteException y GlobalExceptionHandler
├── libreria-front/                # Front-End conectado mediante fetch()
│   ├── index.html
│   └── app.js
└── README.md
```

---

## ✨ Funcionalidades principales

### 📖 Gestión de productos — `/api/productos`

- Listado completo de libros y búsqueda por título, autor o ID.
- Alta de libros con validaciones de negocio: precio y stock no negativos.
- Edición de título, autor, categoría, descripción, imagen, precio y stock.
- Eliminación de libros con confirmación.

### 🛒 Gestión de pedidos y stock — `/api/pedidos`

- Creación de pedidos asociados a un usuario con múltiples ítems.
- Cálculo automático de subtotales y del total del pedido.
- Validación del stock disponible antes de confirmar el pedido.
- Descuento automático de stock en la base de datos mediante `@Transactional`.
- Consulta del historial de pedidos por usuario:

  `GET /api/usuarios/{usuarioId}/pedidos`

### ⚠️ Manejo de excepciones

Se implementa la excepción personalizada `StockInsuficienteException` y un manejador global mediante `@RestControllerAdvice`.

Las respuestas incluyen códigos HTTP estructurados —como `400 Bad Request` y `404 Not Found`— junto con mensajes claros.

---

## 🚀 Cómo ejecutar el proyecto localmente

### 1. Configurar la base de datos (MySQL)

Abrí MySQL Workbench o la consola de MySQL y creá la base de datos:

```sql
CREATE DATABASE libreria_db;
```

Luego, verificá las credenciales en:

`libreria-api/src/main/resources/application.properties`

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/libreria_db
spring.datasource.username=root
spring.datasource.password=TU_CONTRASEÑA
spring.jpa.hibernate.ddl-auto=update
```

> Reemplazá `TU_CONTRASEÑA` por la contraseña configurada en tu instalación de MySQL.

### 2. Levantar el Back-End

1. Abrí la carpeta `libreria-api` en Visual Studio Code.
2. Ejecutá `LibreriaApiApplication.java`.
3. Confirmá en la consola que el servidor inició en `http://localhost:8080`.

Las tablas `libros`, `pedidos` y `lineas_pedido` se generan automáticamente.

### 3. Abrir el Front-End

Con el servidor Java activo, abrí `libreria-front/index.html` en el navegador o utilizá **Live Server**.

Desde la barra de navegación podés acceder a:

**Inicio · Productos · Categorías · Carrito · Historial de pedidos**

---

## 📝 Notas

- La base de datos debe estar creada y MySQL en ejecución antes de iniciar el Back-End.
- Configurá las credenciales locales en `application.properties` antes de ejecutar la aplicación.
