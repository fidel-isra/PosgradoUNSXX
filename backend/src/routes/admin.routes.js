const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authMiddleware, checkRole } = require('../middleware/auth');

// Todas las rutas requieren autenticación y rol de administrador (id_rol = 1)
router.use(authMiddleware);
router.use(checkRole(1));

/**
 * @route   GET /api/admin/usuarios
 * @desc    Listar todos los usuarios
 * @access  Admin
 */
router.get('/usuarios', async (req, res) => {
    try {
        const usuarios = await query(
            `SELECT u.id, u.nombre, u.apellido, u.correo, u.telefono, 
                    r.nombre_rol, u.activo, u.fecha_creacion
             FROM usuarios u
             JOIN roles r ON u.id_rol = r.id
             ORDER BY u.fecha_creacion DESC`
        );

        res.json({
            success: true,
            data: usuarios
        });
    } catch (error) {
        console.error('Error al obtener usuarios:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener usuarios'
        });
    }
});

/**
 * @route   POST /api/admin/programas
 * @desc    Crear nuevo programa
 * @access  Admin
 */
router.post('/programas', async (req, res) => {
    try {
        const { nombre, descripcion, requisitos, duracion, modalidad, costo, fecha_inicio, cupos_disponibles } = req.body;

        const result = await query(
            `INSERT INTO programas (nombre, descripcion, requisitos, duracion, modalidad, costo, fecha_inicio, cupos_disponibles)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [nombre, descripcion, requisitos, duracion, modalidad, costo, fecha_inicio, cupos_disponibles]
        );

        res.status(201).json({
            success: true,
            message: 'Programa creado exitosamente',
            data: { id: result.insertId }
        });
    } catch (error) {
        console.error('Error al crear programa:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear programa'
        });
    }
});

/**
 * @route   PUT /api/admin/programas/:id
 * @desc    Actualizar programa
 * @access  Admin
 */
router.put('/programas/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion, requisitos, duracion, modalidad, costo, fecha_inicio, cupos_disponibles, activo } = req.body;

        await query(
            `UPDATE programas 
             SET nombre = ?, descripcion = ?, requisitos = ?, duracion = ?, 
                 modalidad = ?, costo = ?, fecha_inicio = ?, cupos_disponibles = ?, activo = ?
             WHERE id = ?`,
            [nombre, descripcion, requisitos, duracion, modalidad, costo, fecha_inicio, cupos_disponibles, activo, id]
        );

        res.json({
            success: true,
            message: 'Programa actualizado exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar programa:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar programa'
        });
    }
});

/**
 * @route   GET /api/admin/reportes/inscripciones
 * @desc    Reporte de inscripciones
 * @access  Admin
 */
router.get('/reportes/inscripciones', async (req, res) => {
    try {
        const { fecha_inicio, fecha_fin, id_programa } = req.query;

        let sql = `
            SELECT i.*, u.nombre, u.apellido, u.correo, p.nombre AS programa
            FROM inscripciones i
            JOIN usuarios u ON i.id_usuario = u.id
            JOIN programas p ON i.id_programa = p.id
            WHERE 1=1
        `;
        const params = [];

        if (fecha_inicio) {
            sql += ' AND i.fecha_inscripcion >= ?';
            params.push(fecha_inicio);
        }

        if (fecha_fin) {
            sql += ' AND i.fecha_inscripcion <= ?';
            params.push(fecha_fin);
        }

        if (id_programa) {
            sql += ' AND i.id_programa = ?';
            params.push(id_programa);
        }

        sql += ' ORDER BY i.fecha_inscripcion DESC';

        const inscripciones = await query(sql, params);

        res.json({
            success: true,
            data: inscripciones
        });
    } catch (error) {
        console.error('Error al generar reporte:', error);
        res.status(500).json({
            success: false,
            message: 'Error al generar reporte'
        });
    }
});

/**
 * @route   GET /api/admin/estadisticas
 * @desc    Estadísticas del dashboard
 * @access  Admin
 */
router.get('/estadisticas', async (req, res) => {
    try {
        // Total de usuarios
        const totalUsuarios = await query('SELECT COUNT(*) as total FROM usuarios WHERE activo = true');
        
        // Total de inscripciones activas
        const totalInscripciones = await query('SELECT COUNT(*) as total FROM inscripciones WHERE estado IN ("Activo", "Pagado")');
        
        // Total de programas activos
        const totalProgramas = await query('SELECT COUNT(*) as total FROM programas WHERE activo = true');
        
        // Ingresos totales
        const ingresos = await query('SELECT SUM(monto) as total FROM pagos WHERE estado = "Completado"');

        res.json({
            success: true,
            data: {
                total_usuarios: totalUsuarios[0].total,
                total_inscripciones: totalInscripciones[0].total,
                total_programas: totalProgramas[0].total,
                ingresos_totales: ingresos[0].total || 0
            }
        });
    } catch (error) {
        console.error('Error al obtener estadísticas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener estadísticas'
        });
    }
});

module.exports = router;
