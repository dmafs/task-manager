const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/database');

// Importar rutas
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: '¡Servidor funcionando!' });
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);
// Rutas de tareas
app.use('/api/tasks', taskRoutes);

// Iniciar servidor
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});