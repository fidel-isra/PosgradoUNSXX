const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const bcrypt = require('bcrypt');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

/**
 * @route   GET /api/usuario/perfil
 * @desc    Obtener perfil del usuario autenticado
 * @access  Private
 */
router.get('/perfil', async (req, res) => {
    try {
        const usuarios = await query(
            `SELECT u.id, u.nombre, u.apellido, u.correo, u.telefono, u.foto_perfil, 
                    r.nombre_rol, u.fecha_creacion
             FROM usuarios u
             JOIN roles r ON u.id_rol = r.id
             WHERE u.id = ?`,
            [req.user.id]
        );

        if (usuarios.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Usuario no encontrado'
            });
        }

        res.json({
            success: true,
            data: usuarios[0]
        });
    } catch (error) {
        console.error('Error al obtener perfil:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener perfil'
        });
    }
});

/**
 * @route   PUT /api/usuario/perfil
 * @desc    Actualizar perfil del usuario
 * @access  Private
 */
router.put('/perfil', async (req, res) => {
    try {
        const { nombre, apellido, telefono, foto_perfil } = req.body;
        
        await query(
            'UPDATE usuarios SET nombre = ?, apellido = ?, telefono = ?, foto_perfil = ? WHERE id = ?',
            [nombre, apellido, telefono, foto_perfil, req.user.id]
        );

        res.json({
            success: true,
            message: 'Perfil actualizado exitosamente'
        });
    } catch (error) {
        console.error('Error al actualizar perfil:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar perfil'
        });
    }
});

/**
 * @route   GET /api/usuario/kardex
 * @desc    Obtener kardex académico del estudiante
 * @access  Private
 */
router.get('/kardex', async (req, res) => {
    try {
        const kardex = await query(
            `SELECT a.nombre AS asignatura, a.codigo, a.creditos, 
                    c.calificacion, c.semestre, c.gestion
             FROM calificaciones c
             JOIN asignaturas a ON c.id_asignatura = a.id
             WHERE c.id_usuario = ?
             ORDER BY c.gestion DESC, c.semestre DESC`,
            [req.user.id]
        );

        // Calcular promedio
        const promedio = kardex.length > 0
            ? kardex.reduce((sum, item) => sum + parseFloat(item.calificacion), 0) / kardex.length
            : 0;

        const creditos_totales = kardex.reduce((sum, item) => sum + item.creditos, 0);

        res.json({
            success: true,
            data: {
                kardex,
                estadisticas: {
                    promedio: promedio.toFixed(2),
                    creditos_totales,
                    materias_cursadas: kardex.length
                }
            }
        });
    } catch (error) {
        console.error('Error al obtener kardex:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener kardex'
        });
    }
});

/**
 * @route   GET /api/usuario/inscripciones
 * @desc    Obtener inscripciones del usuario
 * @access  Private
 */
router.get('/inscripciones', async (req, res) => {
    try {
        const inscripciones = await query(
            `SELECT i.*, p.nombre AS programa, p.modalidad, p.duracion
             FROM inscripciones i
             JOIN programas p ON i.id_programa = p.id
             WHERE i.id_usuario = ?
             ORDER BY i.fecha_inscripcion DESC`,
            [req.user.id]
        );

        res.json({
            success: true,
            data: inscripciones
        });
    } catch (error) {
        console.error('Error al obtener inscripciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener inscripciones'
        });
    }
});

/**
 * @route   GET /api/usuario/notificaciones
 * @desc    Obtener notificaciones del usuario
 * @access  Private
 */
router.get('/notificaciones', async (req, res) => {
    try {
        const notificaciones = await query(
            `SELECT * FROM notificaciones 
             WHERE id_usuario = ? 
             ORDER BY fecha_creacion DESC 
             LIMIT 50`,
            [req.user.id]
        );

        res.json({
            success: true,
            data: notificaciones
        });
    } catch (error) {
        console.error('Error al obtener notificaciones:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener notificaciones'
        });
    }
});

/**
 * @route   PUT /api/usuario/notificaciones/:id
 * @desc    Marcar notificación como leída
 * @access  Private
 */
router.put('/notificaciones/:id', async (req, res) => {
    try {
        await query(
            'UPDATE notificaciones SET leido = true WHERE id = ? AND id_usuario = ?',
            [req.params.id, req.user.id]
        );

        res.json({
            success: true,
            message: 'Notificación marcada como leída'
        });
    } catch (error) {
        console.error('Error al actualizar notificación:', error);
        res.status(500).json({
            success: false,
            message: 'Error al actualizar notificación'
        });
    }
});

module.exports = router;
