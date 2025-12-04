const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const { query } = require('../config/database');
const { generateToken } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

/**
 * @route   POST /api/auth/register
 * @desc    Registrar nuevo usuario
 * @access  Public
 */
router.post('/register', [
    body('nombre').trim().notEmpty().withMessage('El nombre es requerido'),
    body('apellido').trim().notEmpty().withMessage('El apellido es requerido'),
    body('correo').isEmail().withMessage('Correo inválido'),
    body('contrasena').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    body('telefono').optional().trim()
], async (req, res) => {
    try {
        // Validar errores
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { nombre, apellido, correo, contrasena, telefono } = req.body;

        // Verificar si el correo ya existe
        const existingUser = await query(
            'SELECT id FROM usuarios WHERE correo = ?',
            [correo]
        );

        if (existingUser.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'El correo ya está registrado'
            });
        }

        // Hashear contraseña
        const salt = await bcrypt.genSalt(10);
        const contrasena_hash = await bcrypt.hash(contrasena, salt);

        // Insertar usuario (rol 2 = estudiante por defecto)
        const result = await query(
            'INSERT INTO usuarios (nombre, apellido, correo, contrasena_hash, telefono, id_rol) VALUES (?, ?, ?, ?, ?, ?)',
            [nombre, apellido, correo, contrasena_hash, telefono || null, 2]
        );

        // Generar token
        const token = generateToken({
            id: result.insertId,
            correo,
            id_rol: 2
        });

        res.status(201).json({
            success: true,
            message: 'Usuario registrado exitosamente',
            data: {
                token,
                usuario: {
                    id: result.insertId,
                    nombre,
                    apellido,
                    correo,
                    rol: 'estudiante'
                }
            }
        });
    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({
            success: false,
            message: 'Error al registrar usuario'
        });
    }
});

/**
 * @route   POST /api/auth/login
 * @desc    Iniciar sesión
 * @access  Public
 */
router.post('/login', [
    body('correo').isEmail().withMessage('Correo inválido'),
    body('contrasena').notEmpty().withMessage('La contraseña es requerida')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { correo, contrasena } = req.body;

        // Buscar usuario
        const users = await query(
            `SELECT u.*, r.nombre_rol 
             FROM usuarios u 
             JOIN roles r ON u.id_rol = r.id 
             WHERE u.correo = ? AND u.activo = true`,
            [correo]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        const usuario = users[0];

        // Verificar contraseña
        const isMatch = await bcrypt.compare(contrasena, usuario.contrasena_hash);
        
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: 'Credenciales inválidas'
            });
        }

        // Generar token
        const token = generateToken({
            id: usuario.id,
            correo: usuario.correo,
            id_rol: usuario.id_rol
        });

        res.json({
            success: true,
            message: 'Inicio de sesión exitoso',
            data: {
                token,
                usuario: {
                    id: usuario.id,
                    nombre: usuario.nombre,
                    apellido: usuario.apellido,
                    correo: usuario.correo,
                    telefono: usuario.telefono,
                    foto_perfil: usuario.foto_perfil,
                    rol: usuario.nombre_rol
                }
            }
        });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({
            success: false,
            message: 'Error al iniciar sesión'
        });
    }
});

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Solicitar recuperación de contraseña
 * @access  Public
 */
router.post('/forgot-password', [
    body('correo').isEmail().withMessage('Correo inválido')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { correo } = req.body;

        // Verificar si el usuario existe
        const users = await query(
            'SELECT id FROM usuarios WHERE correo = ?',
            [correo]
        );

        if (users.length === 0) {
            // Por seguridad, no revelamos si el correo existe o no
            return res.json({
                success: true,
                message: 'Si el correo existe, recibirás instrucciones para recuperar tu contraseña'
            });
        }

        const usuario = users[0];
        const { v4: uuidv4 } = require('uuid');
        const token = uuidv4();
        const expiracion = new Date(Date.now() + 3600000); // 1 hora

        // Guardar token de recuperación
        await query(
            'INSERT INTO tokens_recuperacion (id_usuario, token, expiracion) VALUES (?, ?, ?)',
            [usuario.id, token, expiracion]
        );

        // TODO: Enviar email con el token
        // Por ahora, solo devolvemos el token (en producción, esto se enviaría por email)
        
        res.json({
            success: true,
            message: 'Si el correo existe, recibirás instrucciones para recuperar tu contraseña',
            ...(process.env.NODE_ENV === 'development' && { 
                dev_token: token,
                dev_link: `${process.env.FRONTEND_URL}/reset-password?token=${token}`
            })
        });
    } catch (error) {
        console.error('Error en forgot-password:', error);
        res.status(500).json({
            success: false,
            message: 'Error al procesar la solicitud'
        });
    }
});

/**
 * @route   POST /api/auth/reset-password
 * @desc    Restablecer contraseña con token
 * @access  Public
 */
router.post('/reset-password', [
    body('token').notEmpty().withMessage('Token requerido'),
    body('nueva_contrasena').isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
], async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                errors: errors.array()
            });
        }

        const { token, nueva_contrasena } = req.body;

        // Verificar token
        const tokens = await query(
            'SELECT * FROM tokens_recuperacion WHERE token = ? AND usado = false AND expiracion > NOW()',
            [token]
        );

        if (tokens.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Token inválido o expirado'
            });
        }

        const tokenData = tokens[0];

        // Hashear nueva contraseña
        const salt = await bcrypt.genSalt(10);
        const contrasena_hash = await bcrypt.hash(nueva_contrasena, salt);

        // Actualizar contraseña
        await query(
            'UPDATE usuarios SET contrasena_hash = ? WHERE id = ?',
            [contrasena_hash, tokenData.id_usuario]
        );

        // Marcar token como usado
        await query(
            'UPDATE tokens_recuperacion SET usado = true WHERE id = ?',
            [tokenData.id]
        );

        res.json({
            success: true,
            message: 'Contraseña actualizada exitosamente'
        });
    } catch (error) {
        console.error('Error en reset-password:', error);
        res.status(500).json({
            success: false,
            message: 'Error al restablecer contraseña'
        });
    }
});

module.exports = router;
