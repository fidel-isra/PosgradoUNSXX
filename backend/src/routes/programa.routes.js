const express = require('express');
const router = express.Router();
const { query } = require('../config/database');
const { authMiddleware } = require('../middleware/auth');

/**
 * @route   GET /api/programas
 * @desc    Listar todos los programas activos
 * @access  Public
 */
router.get('/', async (req, res) => {
    try {
        const { modalidad, buscar } = req.query;
        
        let sql = 'SELECT * FROM programas WHERE activo = true';
        const params = [];

        if (modalidad) {
            sql += ' AND modalidad = ?';
            params.push(modalidad);
        }

        if (buscar) {
            sql += ' AND (nombre LIKE ? OR descripcion LIKE ?)';
            params.push(`%${buscar}%`, `%${buscar}%`);
        }

        sql += ' ORDER BY fecha_inicio DESC';

        const programas = await query(sql, params);

        res.json({
            success: true,
            data: programas
        });
    } catch (error) {
        console.error('Error al obtener programas:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener programas'
        });
    }
});

/**
 * @route   GET /api/programas/:id
 * @desc    Obtener detalle de un programa
 * @access  Public
 */
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const programas = await query(
            'SELECT * FROM programas WHERE id = ? AND activo = true',
            [id]
        );

        if (programas.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'Programa no encontrado'
            });
        }

        // Obtener asignaturas del programa
        const asignaturas = await query(
            'SELECT * FROM asignaturas WHERE id_programa = ? ORDER BY semestre, nombre',
            [id]
        );

        res.json({
            success: true,
            data: {
                ...programas[0],
                asignaturas
            }
        });
    } catch (error) {
        console.error('Error al obtener programa:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener programa'
        });
    }
});

module.exports = router;
