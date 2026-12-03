# Sistema de Gestión de Librería — Full Stack (Java + Spring Boot + MySQL + JS)

Aplicación web Full Stack desarrollada para gestionar el catálogo de libros, el control de stock y el procesamiento de pedidos de una librería, integrando una API REST en **Java / Spring Boot** con persistencia en **MySQL** y una interfaz en **HTML, CSS y JavaScript**.

---

## Tecnologías utilizadas

* **Back-End:** Java, Spring Boot, Spring Web (API REST), Spring Data JPA / Hibernate
* **Base de Datos:** MySQL (`libreria_db`)
* **Front-End:** HTML5, CSS3, JavaScript (Fetch API)
* **Herramientas:** Visual Studio Code, MySQL Workbench, Git / GitHub

---

## Estructura del proyecto

```text
proyecto-libreria-fullstack/
├── libreria-api/                  # Back-End en Spring Boot
│   └── src/main/java/com/techlab/libreria_api/
│       ├── productos/             # Entidad Libro, Repositorio, Servicio y Controlador REST
│       ├── pedidos/               # Entidades Pedido y LineaPedido, DTOs, Servicio y Controlador
│       └── excepciones/           # StockInsuficienteException y GlobalExceptionHandler
├── libreria-front/                # Front-End web conectado mediante fetch()
│   ├── index.html
│   └── app.js
└── README.md

Funcionalidades principales
Gestión de Productos (/api/productos)
Listado completo de libros y búsqueda por título, autor o ID.

Alta de nuevos libros con validaciones de negocio (precio y stock no negativos).

Edición de datos existentes (título, autor, categoría, descripción, imagen, precio y stock).

Eliminación de libros con confirmación.

Gestión de Pedidos y Stock (/api/pedidos)
Creación de pedidos asociados a un usuario con múltiples ítems.

Cálculo automático de subtotales y total del pedido.

Validación de stock disponible antes de confirmar y descuento automático en la base de datos (@Transactional).

Consulta del historial de pedidos por usuario (GET /api/usuarios/{usuarioId}/pedidos).

Manejo de Excepciones
Excepción personalizada StockInsuficienteException y manejador global (@RestControllerAdvice) que devuelve respuestas HTTP estructuradas (400 Bad Request, 404 Not Found) con mensajes claros.

Cómo ejecutar el proyecto localmente
1. Configurar la base de datos (MySQL)
Abrir MySQL Workbench o la consola de MySQL.

Crear la base de datos:

SQL
CREATE DATABASE libreria_db;
Verificar las credenciales en libreria-api/src/main/resources/application.properties:

Properties
spring.datasource.url=jdbc:mysql://localhost:3306/libreria_db
spring.datasource.username=root
spring.datasource.password=TU_CONTRASEÑA
spring.jpa.hibernate.ddl-auto=update
2. Levantar el Back-End
Abrir la carpeta libreria-api en Visual Studio Code.

Ejecutar LibreriaApiApplication.java.

Confirmar en la consola que el servidor inició en http://localhost:8080 (las tablas libros, pedidos y lineas_pedido se generan automáticamente).

3. Abrir el Front-End
Con el servidor Java activo, abrir el archivo libreria-front/index.html en el navegador (o mediante Live Server).

Operar desde la barra de navegación: Inicio, Productos, Categorías, Carrito e Historial de Pedidos.