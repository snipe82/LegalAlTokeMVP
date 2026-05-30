const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// ==============================================================================
// 1. REGISTRO DE USUARIO (Onboarding)
// ==============================================================================
const registro = async (req, res) => {
  const { nombre, email, telefono, password, rol, acepta_tratamiento_datos } = req.body;

  try {
    const usuarioExistente = await db.query('SELECT id FROM usuarios WHERE email = $1', [email]);
    if (usuarioExistente.rows.length > 0) {
      return res.status(400).json({ error: 'El correo electrónico ya está registrado.' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const rolUsuario = rol === 'abogado' ? 'abogado' : 'cliente';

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

// ==============================================================================
// 2. INICIO DE SESIÓN (Login) - ¡ACTUALIZADO Y BLINDADO!
// ==============================================================================
const login = async (req, res) => {
  console.log("📥 DATOS RECIBIDOS EN EL LOGIN:", req.body);
  
  // Mapeo tolerante a fallos (admite variables en inglés y español)
  const email = req.body.email || req.body.correo;
  const password = req.body.password || req.body.contrasena;

  if (!email || !password) {
    return res.status(400).json({ error: 'El correo y la contraseña son obligatorios.' });
  }

  try {
    const usuarioRes = await db.query('SELECT * FROM usuarios WHERE email = $1', [email]);
    
    // 🔍 RADAR DE DIAGNÓSTICO 1: Si el correo no existe en tu PostgreSQL local
    if (usuarioRes.rows.length === 0) {
      console.log(`❌ [Login Fallido]: El correo electrónico "${email}" NO existe en la base de datos.`);
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const usuario = usuarioRes.rows[0];

    if (!usuario.password_hash) {
      return res.status(401).json({ error: 'Esta cuenta requiere actualización de contraseña.' });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password_hash);
    
    // 🔍 RADAR DE DIAGNÓSTICO 2: Si el correo existe pero la contraseña está mal digitada
    if (!passwordValido) {
      console.log(`❌ [Login Fallido]: Contraseña incorrecta para el usuario "${email}".`);
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    // Generamos el Token JWT idéntico a antes
    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // 🔒 AJUSTE DE COOKIE PARA ENTORNO DE TÚNELES HTTPS (Dev Tunnels)
    res.cookie('token', token, {
      httpOnly: true,    // Inmune a ataques XSS
      secure: true,      // 🟢 True porque Dev Tunnels fuerza HTTPS y exige cookies seguras
      sameSite: 'none',  // 🟢 'none' permite enviar la cookie entre el subdominio 5174 (Front) y 4242 (Back)
      maxAge: 24 * 60 * 60 * 1000 // 24 horas
    });

    console.log(`🟢 [Login Exitoso]: Sesión iniciada correctamente para: ${email}`);

    res.json({
      mensaje: 'Login exitoso',
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        role: usuario.rol
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ error: 'Error interno al iniciar sesión.' });
  }
};

// ==============================================================================
// 3. CERRAR SESIÓN (Logout)
// ==============================================================================
const logout = async (req, res) => {
  // Limpiamos la cookie usando los mismos parámetros de red compartida
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'none',
    secure: true
  });
  
  res.json({ mensaje: 'Sesión cerrada exitosamente.' });
};

module.exports = {
  registro,
  login,
  logout
};