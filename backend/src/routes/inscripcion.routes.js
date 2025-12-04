const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

/**
 * @route   POST /api/inscripciones
 * @desc    Crear nueva inscripción
 * @access  Private
 */
router.post('/', [
    body('id_programa').isInt().withMessage('ID de programa inválido')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { id_programa } = req.body;

        // Verificar que el programa existe y tiene cupos
        const programas = await query(
            'SELECT * FROM programas WHERE id = ? AND activo = true',
            [id_programa]
        );

        if (programas.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Programa no encontrado'
            });
        }

        const programa = programas[0];

        if (programa.cupos_disponibles <= 0) {
            return res.status(400).json({
                success: false,
                message: 'No hay cupos disponibles para este programa'
            });
        }

        // Verificar que el usuario no esté ya inscrito
        const inscripcionesExistentes = await query(
            'SELECT * FROM inscripciones WHERE id_usuario = ? AND id_programa = ? AND estado != "Cancelado"',
            [req.user.id, id_programa]
        );

        if (inscripcionesExistentes.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Ya estás inscrito en este programa'
            });
        }

        // Crear inscripción
        const result = await query(
            'INSERT INTO inscripciones (id_usuario, id_programa, estado) VALUES (?, ?, ?)',
            [req.user.id, id_programa, 'Pendiente']
        );

        // Crear notificación
        await query(
            'INSERT INTO notificaciones (id_usuario, titulo, mensaje, tipo) VALUES (?, ?, ?, ?)',
            [
                req.user.id,
                'Inscripción Creada',
                `Tu inscripción al programa "${programa.nombre}" ha sido creada. Procede con el pago para confirmarla.`,
                'Info'
            ]
        );

        res.status(201).json({
            success: true,
            message: 'Inscripción creada exitosamente',
            data: {
                id_inscripcion: result.insertId,
                programa: programa.nombre,
                costo: programa.costo
            }
        });
    } catch (error) {
        console.error('Error al crear inscripción:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear inscripción'
        });
    }
});

/**
 * @route   GET /api/inscripciones/:id
 * @desc    Obtener detalle de una inscripción
 * @access  Private
 */
router.get('/:id', async (req, res) => {
    try {
        const inscripciones = await query(
            `SELECT i.*, p.nombre AS programa, p.costo, p.modalidad, p.duracion
             FROM inscripciones i
             JOIN programas p ON i.id_programa = p.id
             WHERE i.id = ? AND i.id_usuario = ?`,
            [req.params.id, req.user.id]
        );

        if (inscripciones.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Inscripción no encontrada'
            });
        }

        res.json({
            success: true,
            data: inscripciones[0]
        });
    } catch (error) {
        console.error('Error al obtener inscripción:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener inscripción'
        });
    }
});

module.exports = router;
