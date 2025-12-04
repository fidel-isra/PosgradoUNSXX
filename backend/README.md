# Backend - PosgradoUNSXX-2025

API RESTful para el Sistema de Gestión de Posgrados de la Universidad Nacional Siglo XX.

## 🚀 Características

- ✅ Autenticación JWT
- ✅ Sistema de roles (Admin, Estudiante, Docente, Visitante)
- ✅ Gestión de programas académicos
- ✅ Sistema de inscripciones
- ✅ Procesamiento de pagos
- ✅ Kardex académico
- ✅ Notificaciones
- ✅ Panel administrativo
- ✅ Reportes y estadísticas

## 📋 Requisitos Previos

- Node.js >= 16.x
- MySQL >= 8.0 (XAMPP recomendado)
- npm o yarn

## ⚙️ Instalación

### 1. Instalar dependencias

```bash
cd backend
npm install
```

### 2. Configurar base de datos

1. Inicia XAMPP y asegúrate de que MySQL esté corriendo
2. Abre phpMyAdmin (http://localhost/phpmyadmin)
3. Importa el archivo `../database/init.sql`

### 3. Configurar variables de entorno

Copia el archivo `.env.example` a `.env`:

```bash
copy .env.example .env
```

Edita `.env` con tus configuraciones:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=postgrado_unsxx
JWT_SECRET=tu_secreto_super_seguro
```

### 4. Iniciar servidor

**Modo desarrollo:**

```bash
npm run dev
```

**Modo producción:**

```bash
npm start
```

El servidor estará disponible en `http://localhost:3000`

## 📚 Documentación de API

### Autenticación

#### Registro

```http
POST /api/auth/register
Content-Type: application/json

{
  "nombre": "Juan",
  "apellido": "Pérez",
  "correo": "juan@example.com",
  "contrasena": "password123",
  "telefono": "71234567"
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "correo": "juan@example.com",
  "contrasena": "password123"
}
```

#### Recuperar Contraseña

```http
POST /api/auth/forgot-password
Content-Type: application/json

{
  "correo": "juan@example.com"
}
```

### Programas

#### Listar Programas

```http
GET /api/programas
GET /api/programas?modalidad=Presencial
GET /api/programas?buscar=maestria
```

#### Detalle de Programa

```http
GET /api/programas/:id
```

### Usuario (Requiere autenticación)

#### Obtener Perfil

```http
GET /api/usuario/perfil
Authorization: Bearer {token}
```

#### Actualizar Perfil

```http
PUT /api/usuario/perfil
Authorization: Bearer {token}
Content-Type: application/json

{
  "nombre": "Juan",
  "apellido": "Pérez",
  "telefono": "71234567"
}
```

#### Obtener Kardex

```http
GET /api/usuario/kardex
Authorization: Bearer {token}
```

#### Mis Inscripciones

```http
GET /api/usuario/inscripciones
Authorization: Bearer {token}
```

#### Notificaciones

```http
GET /api/usuario/notificaciones
Authorization: Bearer {token}
```

### Inscripciones (Requiere autenticación)

#### Crear Inscripción

```http
POST /api/inscripciones
Authorization: Bearer {token}
Content-Type: application/json

{
  "id_programa": 1
}
```

### Pagos (Requiere autenticación)

#### Crear Pago

```http
POST /api/pagos/crear
Authorization: Bearer {token}
Content-Type: application/json

{
  "id_inscripcion": 1,
  "metodo_pago": "tarjeta"
}
```

#### Confirmar Pago

```http
POST /api/pagos/confirmar
Authorization: Bearer {token}
Content-Type: application/json

{
  "id_pago": 1,
  "id_transaccion_externa": "txn_123456"
}
```

### Admin (Requiere rol de administrador)

#### Listar Usuarios

```http
GET /api/admin/usuarios
Authorization: Bearer {token}
```

#### Crear Programa

```http
POST /api/admin/programas
Authorization: Bearer {token}
Content-Type: application/json

{
  "nombre": "Maestría en IA",
  "descripcion": "...",
  "requisitos": "...",
  "duracion": "2 años",
  "modalidad": "Presencial",
  "costo": 15000,
  "fecha_inicio": "2025-03-01",
  "cupos_disponibles": 30
}
```

#### Estadísticas

```http
GET /api/admin/estadisticas
Authorization: Bearer {token}
```

## 🗄️ Estructura de la Base de Datos

### Tablas Principales

1. **usuarios** - Información de usuarios del sistema
2. **roles** - Roles del sistema (admin, estudiante, docente, visitante)
3. **programas** - Programas de posgrado
4. **inscripciones** - Inscripciones de estudiantes
5. **asignaturas** - Materias de cada programa
6. **calificaciones** - Calificaciones de estudiantes
7. **pagos** - Registro de pagos
8. **notificaciones** - Notificaciones del sistema
9. **tokens_recuperacion** - Tokens para recuperación de contraseña
10. **mensajes_soporte** - Chat/soporte
11. **encuestas** - Encuestas y feedback
12. **respuestas_encuestas** - Respuestas de encuestas

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt
- Autenticación JWT con expiración
- Validación de entrada con express-validator
- Rate limiting para prevenir ataques
- Helmet para headers de seguridad
- CORS configurado

## 🧪 Testing

```bash
npm test
```

## 📝 Licencia

MIT

## 👥 Autor

UNSXX DevOps Team - 2025
