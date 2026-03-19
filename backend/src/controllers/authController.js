const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../config/database');
const { sendPasswordResetEmail } = require('../services/emailService');

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ 
        message: 'Por favor completa todos los campos' 
      });
    }

    // Validar longitud de contraseña
    if (password.length < 6) {
      return res.status(400).json({ 
        message: 'La contraseña debe tener al menos 6 caracteres' 
      });
    }
    // Validar que tenga letras
if (!/[a-zA-Z]/.test(password)) {
  return res.status(400).json({ 
    message: 'La contraseña debe contener al menos una letra' 
  });
}

    // Validar que tenga números
    if (!/\d/.test(password)) {
      return res.status(400).json({ 
        message: 'La contraseña debe contener al menos un número' 
      });
    }

    // Validar que tenga caracteres especiales
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return res.status(400).json({ 
        message: 'La contraseña debe contener al menos un carácter especial' 
      });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Error en el servidor' });
      }

      if (results.length > 0) {
        return res.status(400).json({ 
          message: 'El email ya está registrado' 
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      db.query(
        'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword],
        (err, result) => {
          if (err) {
            return res.status(500).json({ message: 'Error al registrar usuario' });
          }

          res.status(201).json({ 
            message: 'Usuario registrado exitosamente',
            userId: result.insertId 
          });
        }
      );
    });
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        message: 'Por favor completa todos los campos' 
      });
    }

    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Error en el servidor' });
      }

      if (results.length === 0) {
        return res.status(401).json({ 
          message: 'Email o contraseña incorrectos' 
        });
      }

      const user = results[0];

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        return res.status(401).json({ 
          message: 'Email o contraseña incorrectos' 
        });
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        message: 'Login exitoso',
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email
        }
      });
    });
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor' });
  }
};


const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ message: 'El email es obligatorio' });

    db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
      if (err) return res.status(500).json({ message: 'Error en el servidor' });

      if (results.length > 0) {
        const token = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

        db.query('DELETE FROM password_reset_tokens WHERE email = ?', [email], async (err) => {
          if (err) return;
          db.query(
            'INSERT INTO password_reset_tokens (email, token, expires_at) VALUES (?, ?, ?)',
            [email, token, expiresAt],
            async (err) => {
              if (err) return;
              try { await sendPasswordResetEmail(email, token); }
              catch (e) { console.error('Error enviando email:', e); }
            }
          );
        });
      }

      res.json({ message: 'Si el email existe, recibirás un enlace en breve.' });
    });
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor' });
  }
};

const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) return res.status(400).json({ message: 'Token y contraseña son obligatorios' });
    if (password.length < 6) return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
    if (!/[a-zA-Z]/.test(password) || !/\d/.test(password) || !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      return res.status(400).json({ message: 'La contraseña debe tener letras, números y un carácter especial' });
    }

    db.query(
      'SELECT * FROM password_reset_tokens WHERE token = ? AND expires_at > NOW()',
      [token],
      async (err, results) => {
        if (err) return res.status(500).json({ message: 'Error en el servidor' });
        if (results.length === 0) return res.status(400).json({ message: 'Token inválido o expirado' });

        const { email } = results[0];
        const hashedPassword = await bcrypt.hash(password, 10);

        db.query('UPDATE users SET password = ? WHERE email = ?', [hashedPassword, email], (err) => {
          if (err) return res.status(500).json({ message: 'Error al actualizar contraseña' });
          db.query('DELETE FROM password_reset_tokens WHERE token = ?', [token]);
          res.json({ message: 'Contraseña actualizada exitosamente' });
        });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Error en el servidor' });
  }
};

module.exports = { register, login, forgotPassword, resetPassword };