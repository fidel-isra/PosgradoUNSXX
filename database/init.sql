-- PosgradoUNSXX-2025 - Script de Inicialización de Base de Datos
-- Autor: Sistema de Gestión de Posgrados UNSXX
-- Fecha: 2025-12-03

-- Crear base de datos
CREATE DATABASE IF NOT EXISTS postgrado_unsxx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE postgrado_unsxx;

-- ============================================
-- TABLA: roles
-- ============================================
CREATE TABLE roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre_rol VARCHAR(50) UNIQUE NOT NULL,
    descripcion TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ============================================
-- TABLA: usuarios
-- ============================================
CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    correo VARCHAR(150) UNIQUE NOT NULL,
    contrasena_hash VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    foto_perfil VARCHAR(255),
    id_rol INT NOT NULL,
    activo BOOLEAN DEFAULT true,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_rol) REFERENCES roles(id) ON DELETE RESTRICT,
    INDEX idx_correo (correo),
    INDEX idx_rol (id_rol)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: programas
-- ============================================
CREATE TABLE programas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    requisitos TEXT,
    duracion VARCHAR(100),
    modalidad ENUM('Presencial', 'Virtual', 'Híbrida') NOT NULL,
    costo DECIMAL(10,2) NOT NULL,
    fecha_inicio DATE,
    cupos_disponibles INT DEFAULT 0,
    activo BOOLEAN DEFAULT true,
    imagen_url VARCHAR(255),
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_activo (activo),
    INDEX idx_modalidad (modalidad)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: inscripciones
-- ============================================
CREATE TABLE inscripciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    id_programa INT NOT NULL,
    fecha_inscripcion DATETIME DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('Pendiente', 'Pagado', 'Activo', 'Finalizado', 'Cancelado') DEFAULT 'Pendiente',
    documentos_cargados JSON,
    codigo_inscripcion VARCHAR(50) UNIQUE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (id_programa) REFERENCES programas(id) ON DELETE RESTRICT,
    INDEX idx_usuario (id_usuario),
    INDEX idx_programa (id_programa),
    INDEX idx_estado (estado)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: asignaturas
-- ============================================
CREATE TABLE asignaturas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_programa INT NOT NULL,
    nombre VARCHAR(200) NOT NULL,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    creditos INT NOT NULL DEFAULT 0,
    descripcion TEXT,
    semestre INT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_programa) REFERENCES programas(id) ON DELETE CASCADE,
    INDEX idx_programa (id_programa),
    INDEX idx_codigo (codigo)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: calificaciones
-- ============================================
CREATE TABLE calificaciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    id_asignatura INT NOT NULL,
    calificacion DECIMAL(5,2),
    semestre VARCHAR(20),
    gestion VARCHAR(10),
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (id_asignatura) REFERENCES asignaturas(id) ON DELETE CASCADE,
    INDEX idx_usuario (id_usuario),
    INDEX idx_asignatura (id_asignatura),
    UNIQUE KEY unique_calificacion (id_usuario, id_asignatura, semestre, gestion)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: pagos
-- ============================================
CREATE TABLE pagos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_inscripcion INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    metodo_pago VARCHAR(50),
    estado ENUM('Pendiente', 'Completado', 'Fallido', 'Reembolsado') DEFAULT 'Pendiente',
    id_transaccion_externa VARCHAR(100),
    fecha_pago DATETIME DEFAULT CURRENT_TIMESTAMP,
    comprobante_url VARCHAR(255),
    detalles JSON,
    FOREIGN KEY (id_inscripcion) REFERENCES inscripciones(id) ON DELETE CASCADE,
    INDEX idx_inscripcion (id_inscripcion),
    INDEX idx_estado (estado),
    INDEX idx_transaccion (id_transaccion_externa)
) ENGINE=InnoDB;

-- ============================================
-- TABLA: notificaciones
-- ============================================
CREATE TABLE notificaciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    titulo VARCHAR(200) NOT NULL,
    mensaje TEXT NOT NULL,
    tipo ENUM('Info', 'Alerta', 'Urgente') DEFAULT 'Info',
    leido BOOLEAN DEFAULT false,
    url_accion VARCHAR(255),
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_usuario (id_usuario),
    INDEX idx_leido (leido),
    INDEX idx_tipo (tipo)
) ENGINE=InnoDB;

-- ============================================
-- TABLA ADICIONAL: tokens_recuperacion
-- Para recuperación de contraseñas
-- ============================================
CREATE TABLE tokens_recuperacion (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expiracion DATETIME NOT NULL,
    usado BOOLEAN DEFAULT false,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_usuario (id_usuario)
) ENGINE=InnoDB;

-- ============================================
-- TABLA ADICIONAL: mensajes_soporte
-- Para chat/asistencia en línea
-- ============================================
CREATE TABLE mensajes_soporte (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT,
    nombre VARCHAR(100),
    correo VARCHAR(150),
    asunto VARCHAR(200),
    mensaje TEXT NOT NULL,
    estado ENUM('Abierto', 'En proceso', 'Resuelto', 'Cerrado') DEFAULT 'Abierto',
    respuesta TEXT,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_respuesta DATETIME,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_estado (estado),
    INDEX idx_usuario (id_usuario)
) ENGINE=InnoDB;

-- ============================================
-- TABLA ADICIONAL: encuestas
-- Para feedback y encuestas
-- ============================================
CREATE TABLE encuestas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(200) NOT NULL,
    descripcion TEXT,
    preguntas JSON NOT NULL,
    activa BOOLEAN DEFAULT true,
    fecha_inicio DATE,
    fecha_fin DATE,
    fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_activa (activa)
) ENGINE=InnoDB;

-- ============================================
-- TABLA ADICIONAL: respuestas_encuestas
-- ============================================
CREATE TABLE respuestas_encuestas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_encuesta INT NOT NULL,
    id_usuario INT,
    respuestas JSON NOT NULL,
    fecha_respuesta DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_encuesta) REFERENCES encuestas(id) ON DELETE CASCADE,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_encuesta (id_encuesta),
    INDEX idx_usuario (id_usuario)
) ENGINE=InnoDB;

-- ============================================
-- INSERTAR DATOS INICIALES
-- ============================================

-- Roles del sistema
INSERT INTO roles (nombre_rol, descripcion) VALUES
('administrador', 'Acceso completo al sistema, gestión de contenidos y usuarios'),
('estudiante', 'Acceso a panel académico, inscripciones y documentos'),
('docente', 'Acceso a gestión de calificaciones y avisos'),
('visitante', 'Acceso solo a información pública');

-- Usuario administrador por defecto
-- Contraseña: Admin123! (debe cambiarse en producción)
INSERT INTO usuarios (nombre, apellido, correo, contrasena_hash, id_rol) VALUES
('Administrador', 'Sistema', 'admin@postgradounsxx.edu.bo', '$2b$10$rZ5qJxH8qKxH8qKxH8qKxOYvZ5qJxH8qKxH8qKxH8qKxH8qKxH8qK', 1);

-- Programas de ejemplo
INSERT INTO programas (nombre, descripcion, requisitos, duracion, modalidad, costo, fecha_inicio, cupos_disponibles) VALUES
('Maestría en Ciencias de la Computación', 
 'Programa enfocado en inteligencia artificial, desarrollo de software y tecnologías emergentes.',
 'Título de licenciatura en áreas afines, experiencia profesional mínima de 2 años',
 '2 años (4 semestres)',
 'Presencial',
 15000.00,
 '2025-03-01',
 30),
('Doctorado en Investigación Científica',
 'Formación de investigadores de alto nivel con enfoque en metodología científica avanzada.',
 'Título de maestría, proyecto de investigación aprobado, publicaciones previas',
 '4 años (8 semestres)',
 'Presencial',
 25000.00,
 '2025-03-01',
 15),
('Diplomado en Gestión Empresarial',
 'Programa ejecutivo para profesionales que buscan actualizar sus competencias gerenciales.',
 'Título de licenciatura, experiencia laboral mínima de 1 año',
 '6 meses',
 'Híbrida',
 5000.00,
 '2025-02-15',
 50);

-- Asignaturas de ejemplo para Maestría en Ciencias de la Computación
INSERT INTO asignaturas (id_programa, nombre, codigo, creditos, semestre) VALUES
(1, 'Inteligencia Artificial Avanzada', 'MCC-101', 4, 1),
(1, 'Arquitectura de Software', 'MCC-102', 4, 1),
(1, 'Metodología de la Investigación', 'MCC-103', 3, 1),
(1, 'Machine Learning', 'MCC-201', 4, 2),
(1, 'Computación en la Nube', 'MCC-202', 4, 2);

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista: Estudiantes con sus inscripciones activas
CREATE VIEW vista_estudiantes_activos AS
SELECT 
    u.id,
    u.nombre,
    u.apellido,
    u.correo,
    p.nombre AS programa,
    i.estado,
    i.fecha_inscripcion
FROM usuarios u
JOIN inscripciones i ON u.id = i.id_usuario
JOIN programas p ON i.id_programa = p.id
WHERE u.id_rol = 2 AND i.estado IN ('Activo', 'Pagado');

-- Vista: Kardex académico
CREATE VIEW vista_kardex AS
SELECT 
    u.id AS id_usuario,
    u.nombre,
    u.apellido,
    a.nombre AS asignatura,
    a.codigo,
    a.creditos,
    c.calificacion,
    c.semestre,
    c.gestion
FROM usuarios u
JOIN calificaciones c ON u.id = c.id_usuario
JOIN asignaturas a ON c.id_asignatura = a.id
ORDER BY u.id, c.gestion, c.semestre;

-- ============================================
-- PROCEDIMIENTOS ALMACENADOS
-- ============================================

DELIMITER //

-- Procedimiento: Calcular promedio de un estudiante
CREATE PROCEDURE calcular_promedio_estudiante(IN p_id_usuario INT)
BEGIN
    SELECT 
        AVG(calificacion) AS promedio,
        SUM(a.creditos) AS creditos_totales
    FROM calificaciones c
    JOIN asignaturas a ON c.id_asignatura = a.id
    WHERE c.id_usuario = p_id_usuario;
END //

-- Procedimiento: Obtener estadísticas de inscripciones
CREATE PROCEDURE estadisticas_inscripciones()
BEGIN
    SELECT 
        p.nombre AS programa,
        COUNT(i.id) AS total_inscripciones,
        SUM(CASE WHEN i.estado = 'Activo' THEN 1 ELSE 0 END) AS activas,
        SUM(CASE WHEN i.estado = 'Pendiente' THEN 1 ELSE 0 END) AS pendientes
    FROM programas p
    LEFT JOIN inscripciones i ON p.id = i.id_programa
    GROUP BY p.id, p.nombre;
END //

DELIMITER ;

-- ============================================
-- TRIGGERS
-- ============================================

DELIMITER //

-- Trigger: Generar código de inscripción automáticamente
CREATE TRIGGER generar_codigo_inscripcion
BEFORE INSERT ON inscripciones
FOR EACH ROW
BEGIN
    IF NEW.codigo_inscripcion IS NULL THEN
        SET NEW.codigo_inscripcion = CONCAT('INS-', YEAR(NOW()), '-', LPAD(NEW.id_programa, 3, '0'), '-', LPAD(NEW.id_usuario, 5, '0'));
    END IF;
END //

-- Trigger: Actualizar cupos disponibles al inscribirse
CREATE TRIGGER actualizar_cupos_inscripcion
AFTER INSERT ON inscripciones
FOR EACH ROW
BEGIN
    UPDATE programas 
    SET cupos_disponibles = cupos_disponibles - 1 
    WHERE id = NEW.id_programa AND cupos_disponibles > 0;
END //

-- Trigger: Restaurar cupos al cancelar inscripción
CREATE TRIGGER restaurar_cupos_cancelacion
AFTER UPDATE ON inscripciones
FOR EACH ROW
BEGIN
    IF NEW.estado = 'Cancelado' AND OLD.estado != 'Cancelado' THEN
        UPDATE programas 
        SET cupos_disponibles = cupos_disponibles + 1 
        WHERE id = NEW.id_programa;
    END IF;
END //

DELIMITER ;

-- ============================================
-- ÍNDICES ADICIONALES PARA OPTIMIZACIÓN
-- ============================================

-- Índices compuestos para consultas frecuentes
CREATE INDEX idx_inscripciones_usuario_estado ON inscripciones(id_usuario, estado);
CREATE INDEX idx_calificaciones_usuario_semestre ON calificaciones(id_usuario, semestre, gestion);
CREATE INDEX idx_notificaciones_usuario_leido ON notificaciones(id_usuario, leido);

-- ============================================
-- FIN DEL SCRIPT
-- ============================================

SELECT 'Base de datos postgrado_unsxx creada exitosamente' AS mensaje;
