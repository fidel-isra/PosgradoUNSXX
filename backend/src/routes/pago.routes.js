const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

/**
 * @route   POST /api/pagos/crear
 * @desc    Crear intención de pago
 * @access  Private
 */
router.post('/crear', async (req, res) => {
    try {
        const { id_inscripcion, metodo_pago } = req.body;

        // Verificar que la inscripción pertenece al usuario
        const inscripciones = await query(
            `SELECT i.*, p.costo 
             FROM inscripciones i
             JOIN programas p ON i.id_programa = p.id
             WHERE i.id = ? AND i.id_usuario = ?`,
            [id_inscripcion, req.user.id]
        );

        if (inscripciones.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Inscripción no encontrada'
            });
        }

        const inscripcion = inscripciones[0];

        if (inscripcion.estado === 'Pagado' || inscripcion.estado === 'Activo') {
            return res.status(400).json({
                success: false,
                message: 'Esta inscripción ya ha sido pagada'
            });
        }

        // Crear registro de pago
        const result = await query(
            'INSERT INTO pagos (id_inscripcion, monto, metodo_pago, estado) VALUES (?, ?, ?, ?)',
            [id_inscripcion, inscripcion.costo, metodo_pago, 'Pendiente']
        );

        // TODO: Integrar con pasarela de pago real (Stripe, PayPal, etc.)
        // Por ahora, simulamos la creación de la intención de pago

        res.json({
            success: true,
            message: 'Intención de pago creada',
            data: {
                id_pago: result.insertId,
                monto: inscripcion.costo,
                metodo_pago,
                // En producción, aquí iría el payment_intent_id de Stripe o similar
                payment_url: `${process.env.FRONTEND_URL}/pago/${result.insertId}`
            }
        });
    } catch (error) {
        console.error('Error al crear pago:', error);
        res.status(500).json({
            success: false,
            message: 'Error al crear pago'
        });
    }
});

/**
 * @route   POST /api/pagos/confirmar
 * @desc    Confirmar pago completado
 * @access  Private
 */
router.post('/confirmar', async (req, res) => {
    try {
        const { id_pago, id_transaccion_externa } = req.body;

        // Verificar que el pago existe y pertenece al usuario
        const pagos = await query(
            `SELECT p.*, i.id_usuario 
             FROM pagos p
             JOIN inscripciones i ON p.id_inscripcion = i.id
             WHERE p.id = ?`,
            [id_pago]
        );

        if (pagos.length === 0 || pagos[0].id_usuario !== req.user.id) {
            return res.status(404).json({
                success: false,
                message: 'Pago no encontrado'
            });
        }

        const pago = pagos[0];

        // Actualizar estado del pago
        await query(
            'UPDATE pagos SET estado = ?, id_transaccion_externa = ? WHERE id = ?',
            ['Completado', id_transaccion_externa, id_pago]
        );

        // Actualizar estado de la inscripción
        await query(
            'UPDATE inscripciones SET estado = ? WHERE id = ?',
            ['Pagado', pago.id_inscripcion]
        );

        // Crear notificación
        await query(
            'INSERT INTO notificaciones (id_usuario, titulo, mensaje, tipo) VALUES (?, ?, ?, ?)',
            [
                req.user.id,
                'Pago Confirmado',
                'Tu pago ha sido procesado exitosamente. Tu inscripción está ahora activa.',
                'Info'
            ]
        );

        res.json({
            success: true,
            message: 'Pago confirmado exitosamente'
        });
    } catch (error) {
        console.error('Error al confirmar pago:', error);
        res.status(500).json({
            success: false,
            message: 'Error al confirmar pago'
        });
    }
});

/**
 * @route   GET /api/pagos/historial
 * @desc    Obtener historial de pagos del usuario
 * @access  Private
 */
router.get('/historial', async (req, res) => {
    try {
        const pagos = await query(
            `SELECT p.*, i.codigo_inscripcion, pr.nombre AS programa
             FROM pagos p
             JOIN inscripciones i ON p.id_inscripcion = i.id
             JOIN programas pr ON i.id_programa = pr.id
             WHERE i.id_usuario = ?
             ORDER BY p.fecha_pago DESC`,
            [req.user.id]
        );

        res.json({
            success: true,
            data: pagos
        });
    } catch (error) {
        console.error('Error al obtener historial de pagos:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener historial de pagos'
        });
    }
});

module.exports = router;
