# 🚀 Instrucciones para Encender el Sistema PosgradoUNSXX

## 📋 Requisitos Previos

Antes de empezar, asegúrate de tener instalado:

- ✅ **XAMPP** (para MySQL)
- ✅ **Node.js** (versión 16 o superior)
- ✅ **Visual Studio Code** (o cualquier editor de código)

---

## 🔥 Paso a Paso para Encender el Sistema

### **PASO 1: Iniciar la Base de Datos** 🗄️

1. **Abre XAMPP Control Panel**
2. **Inicia Apache y MySQL** (click en "Start" en ambos)
3. **Espera** a que ambos tengan fondo verde
4. **Verifica** que MySQL esté corriendo en el puerto 3306

**✅ Confirmación:** Deberías ver ambos servicios con fondo verde en XAMPP

---

### **PASO 2: Crear la Base de Datos** 📊

1. **Abre tu navegador** y ve a: `http://localhost/phpmyadmin`
2. **Click en "Nueva"** en el panel izquierdo
3. **Nombre de la base de datos:** `posgrado_unsxx`
4. **Cotejamiento:** `utf8mb4_unicode_ci`
5. **Click en "Crear"**

**✅ Confirmación:** Deberías ver la base de datos `posgrado_unsxx` en la lista

---

### **PASO 3: Importar las Tablas** 📥

1. **Click en la base de datos** `posgrado_unsxx` que acabas de crear
2. **Click en la pestaña "Importar"** en la parte superior
3. **Click en "Seleccionar archivo"**
4. **Navega a:**
   ```
   C:\Users\fidel\Downloads\Proyectos\MATERIAS DE 4TO\DevOps\4to Parcial\Postgrado UNSXX\database\init.sql
   ```
5. **Click en "Continuar"** al final de la página
6. **Espera** a que termine la importación

**✅ Confirmación:** Deberías ver un mensaje de éxito y 12 tablas creadas

---

### **PASO 4: Configurar el Backend** ⚙️

1. **Abre Visual Studio Code**
2. **Abre la carpeta del proyecto:**
   ```
   C:\Users\fidel\Downloads\Proyectos\MATERIAS DE 4TO\DevOps\4to Parcial\Postgrado UNSXX
   ```
3. **Navega a la carpeta `backend`**
4. **Crea un archivo `.env`** (copia de `.env.example`)
5. **Edita el archivo `.env`** con estos valores:
   ```env
   PORT=3000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=posgrado_unsxx
   JWT_SECRET=tu_secreto_super_seguro_12345
   FRONTEND_URL=http://localhost:5174
   ```

**✅ Confirmación:** El archivo `.env` debe estar en la carpeta `backend`

---

### **PASO 5: Instalar Dependencias del Backend** 📦

1. **Abre una terminal** en VS Code (Ctrl + `)
2. **Navega a la carpeta backend:**
   ```bash
   cd backend
   ```
3. **Instala las dependencias:**
   ```bash
   npm install
   ```
4. **Espera** a que termine la instalación (puede tomar 1-2 minutos)

**✅ Confirmación:** Deberías ver la carpeta `node_modules` creada en `backend`

---

### **PASO 6: Iniciar el Backend** 🟢

1. **En la misma terminal** (dentro de la carpeta `backend`):
   ```bash
   npm run dev
   ```
2. **Espera** a ver el mensaje:
   ```
   ╔════════════════════════════════════════════╗
   ║   🎓 API PosgradoUNSXX-2025               ║
   ╠════════════════════════════════════════════╣
   ║   🚀 Servidor: http://localhost:3000      ║
   ║   📊 Entorno: development                  ║
   ║   🗄️  Base de Datos: Conectada             ║
   ╚════════════════════════════════════════════╝
   ```

**✅ Confirmación:** El backend está corriendo en `http://localhost:3000`

**⚠️ IMPORTANTE:** NO cierres esta terminal, déjala abierta

---

### **PASO 7: Instalar Dependencias del Frontend** 📦

1. **Abre una NUEVA terminal** en VS Code (click en el + en la terminal)
2. **Navega a la carpeta frontend-web:**
   ```bash
   cd frontend-web
   ```
3. **Instala las dependencias:**
   ```bash
   npm install
   ```
4. **Espera** a que termine la instalación

**✅ Confirmación:** Deberías ver la carpeta `node_modules` creada en `frontend-web`

---

### **PASO 8: Iniciar el Frontend** 🎨

1. **En la misma terminal** (dentro de la carpeta `frontend-web`):
   ```bash
   npm run dev
   ```
2. **Espera** a ver el mensaje:

   ```
   VITE v5.x.x  ready in xxx ms

   ➜  Local:   http://localhost:5174/
   ➜  Network: use --host to expose
   ```

**✅ Confirmación:** El frontend está corriendo en `http://localhost:5174`

**⚠️ IMPORTANTE:** NO cierres esta terminal tampoco

---

### **PASO 9: Abrir la Página** 🌐

1. **Abre tu navegador** (Chrome, Firefox, Edge, etc.)
2. **Ve a la dirección:**
   ```
   http://localhost:5174
   ```
3. **¡Listo!** Deberías ver la página principal con efectos 3D

**✅ Confirmación:** Deberías ver la página de inicio con:

- Fondo 3D con partículas animadas
- Navbar con el logo
- Sección "Bienvenido al Posgrado UNSXX"
- Estadísticas animadas
- Footer completo

---

## 🎯 Resumen Rápido

**Orden de inicio:**

1. ✅ XAMPP (MySQL)
2. ✅ Importar base de datos
3. ✅ Backend (`npm run dev` en carpeta `backend`)
4. ✅ Frontend (`npm run dev` en carpeta `frontend-web`)
5. ✅ Abrir navegador en `http://localhost:5174`

---

## 🔧 Solución de Problemas

### ❌ Error: "Cannot connect to database"

**Solución:**

- Verifica que MySQL esté corriendo en XAMPP
- Verifica que el archivo `.env` tenga los datos correctos
- Verifica que la base de datos `posgrado_unsxx` exista

### ❌ Error: "Port 3000 is already in use"

**Solución:**

- Cierra cualquier otra aplicación que use el puerto 3000
- O cambia el puerto en el archivo `.env` del backend

### ❌ Error: "Port 5174 is already in use"

**Solución:**

- Cierra cualquier otra aplicación que use el puerto 5174
- O Vite automáticamente usará el siguiente puerto disponible (5175)

### ❌ La página se queda en "Cargando..."

**Solución:**

- Verifica que el backend esté corriendo
- Abre la consola del navegador (F12) y busca errores
- Verifica que no haya errores de CORS

---

## 📱 Probar el Sistema

### 1. **Crear una Cuenta**

- Click en "Iniciar Sesión"
- Click en "Regístrate aquí"
- Llena el formulario
- Click en "Crear Mi Cuenta"

### 2. **Ver Programas**

- Click en "Programas" en el menú
- Deberías ver 3 programas desde la base de datos

### 3. **Inscribirse**

- Click en "Inscribirse Ahora" en cualquier programa
- Confirma la inscripción

### 4. **Ver Dashboard**

- Click en "Mi Panel" en el menú
- Verás tu perfil, inscripciones y kardex

---

## 🛑 Cómo Apagar el Sistema

1. **Cierra el navegador**
2. **En la terminal del frontend:** Presiona `Ctrl + C`
3. **En la terminal del backend:** Presiona `Ctrl + C`
4. **En XAMPP:** Click en "Stop" en MySQL y Apache

---

## 📞 Ayuda

Si tienes problemas:

1. Verifica que todos los pasos se hayan completado
2. Revisa los mensajes de error en las terminales
3. Abre la consola del navegador (F12) para ver errores JavaScript

---

**¡Listo! Tu sistema está funcionando! 🎉**

**URLs importantes:**

- 🌐 **Frontend:** http://localhost:5174
- 🔧 **Backend API:** http://localhost:3000
- 🗄️ **phpMyAdmin:** http://localhost/phpmyadmin

---

**Desarrollado para UNSXX - 2025**
