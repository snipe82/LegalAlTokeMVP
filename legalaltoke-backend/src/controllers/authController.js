const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// 1. Registro de Usuario (Onboarding) actualizado
const registro = async (req, res) => {
  // Ahora extraemos también acepta_tratamiento_datos
  const { nombre, email, telefono, password, rol, acepta_tratamiento_datos } = req.body;

  try {
    const usuarioExistente = await db.query('SELECT id FROM usuarios WHERE email = $1', [email]);
    if (usuarioExistente.rows.length > 0) {
      return res.status(400).json({ error: 'El correo electrónico ya está registrado.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const rolUsuario = rol === 'abogado' ? 'abogado' : 'cliente';

    // Insertamos el usuario, dejando constancia de la aceptación y la hora exacta
    const nuevoUsuario = await db.query(
      `INSERT INTO usuarios (nombre, email, telefono, rol, password_hash, acepta_tratamiento_datos, fecha_aceptacion_datos) 
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP) 
       RETURNING id, nombre, email, rol, fecha_aceptacion_datos`,
      [nombre, email, telefono, rolUsuario, passwordHash, acepta_tratamiento_datos]
    );

    res.status(201).json({
      mensaje: '¡Usuario registrado con éxito!',
      usuario: nuevoUsuario.rows[0]
    });

  } catch (error) {
    console.error('Error en registro:', error);
    res.status(500).json({ error: 'Error interno al registrar el usuario.' });
  }
};

// Modifica la función de LOGIN y agrega la de LOGOUT en src/controllers/authController.js
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const usuarioRes = await db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    if (usuarioRes.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const usuario = usuarioRes.rows[0];

    if (!usuario.password_hash) {
      return res.status(401).json({ error: 'Esta cuenta requiere actualización de contraseña.' });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password_hash);
    if (!passwordValido) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    // Generamos el Token JWT idéntico a antes
    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 🔒 LA MAGIA: Guardar el token en una cookie HttpOnly
    res.cookie('token', token, {
      httpOnly: true, // Evita que JavaScript (frontend) acceda al token. Inmune a ataques XSS.
      secure: false,  // Cambiar a 'true' en producción cuando tengamos HTTPS (en localhost va en false)
      sameSite: 'lax', // Protege contra ataques CSRF
      maxAge: 24 * 60 * 60 * 1000 // Tiempo de vida de la cookie coincidente con el JWT (24 horas en milisegundos)
    });

    // Ya NO enviamos el token en el cuerpo del JSON, va oculto y blindado en la cookie.
    res.json({
      mensaje: 'Login exitoso',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno al iniciar sesión.' });
  }
};

// 3. Cerrar Sesión (Logout) - Limpiar la cookie del navegador
const logout = async (req, res) => {
  // Simplemente le decimos al navegador que borre la cookie 'token'
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: false // Igual que en el login
  });
  
  res.json({ mensaje: 'Sesión cerrada exitosamente.' });
};

module.exports = {
  registro,
  login,
  logout // <-- No olvides exportarlo aquí abajo
};