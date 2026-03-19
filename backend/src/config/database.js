const mysql = require('mysql2');
require('dotenv').config();

// Crear pool de conexiones (se reconecta automáticamente si se cae)
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,      // máximo 10 conexiones simultáneas
  queueLimit: 0             // sin límite de solicitudes en cola
  
});

// Verificar que el pool puede conectarse al iniciar
pool.getConnection((err, connection) => {
  if (err) {
    console.error(' Error conectando a la base de datos:', err);
    return;
  }
  console.log(' Conectado a la base de datos MySQL (pool)');
  connection.release(); // liberar la conexión de vuelta al pool
});

module.exports = pool;