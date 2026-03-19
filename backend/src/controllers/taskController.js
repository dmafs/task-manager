const db = require('../config/database');

// Obtener todas las tareas del usuario
const getTasks = (req, res) => {
  const userId = req.userId;

  db.query(
    'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Error al obtener tareas' });
      }

      res.json({
        tasks: results
      });
    }
  );
};

// Crear una nueva tarea
const createTask = (req, res) => {
  const userId = req.userId;
  const { title, description, priority, due_date } = req.body;

  if (!title) {
    return res.status(400).json({ 
      message: 'El título es obligatorio' 
    });
  }

  db.query(
    'INSERT INTO tasks (user_id, title, description, priority, due_date) VALUES (?, ?, ?, ?, ?)',
    [userId, title, description || null, priority || 'medium', due_date || null],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Error al crear tarea' });
      }

      res.status(201).json({
        message: 'Tarea creada exitosamente',
        taskId: result.insertId
      });
    }
  );
};

// Actualizar una tarea
const updateTask = (req, res) => {
  const userId = req.userId;
  const taskId = req.params.id;
  const { title, description, status, priority, due_date } = req.body;

  // Validar due_date si viene en el body
  if (due_date !== undefined && due_date !== null && due_date !== '') {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(due_date) || isNaN(new Date(due_date).getTime())) {
      return res.status(400).json({
        message: 'Formato de fecha inválido. Usa YYYY-MM-DD'
      });
    }
  }

  // Validar status si viene en el body
  const validStatuses = ['pending', 'in_progress', 'completed'];
  if (status !== undefined && !validStatuses.includes(status)) {
    return res.status(400).json({
      message: `Estado inválido. Usa: ${validStatuses.join(', ')}`
    });
  }

  // Validar priority si viene en el body
  const validPriorities = ['low', 'medium', 'high'];
  if (priority !== undefined && !validPriorities.includes(priority)) {
    return res.status(400).json({
      message: `Prioridad inválida. Usa: ${validPriorities.join(', ')}`
    });
  }

  db.query(
    'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
    [taskId, userId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Error en el servidor' });
      }

      if (results.length === 0) {
        return res.status(404).json({ 
          message: 'Tarea no encontrada' 
        });
      }

      const current = results[0];

      db.query(
        'UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, due_date = ? WHERE id = ? AND user_id = ?',
        [
          title       ?? current.title,
          description ?? current.description,
          status      ?? current.status,
          priority    ?? current.priority,
          due_date    ?? current.due_date,
          taskId,
          userId
        ],
        (err) => {
          if (err) {
            return res.status(500).json({ message: 'Error al actualizar tarea' });
          }

          res.json({
            message: 'Tarea actualizada exitosamente'
          });
        }
      );
    }
  );
};

// Eliminar una tarea
const deleteTask = (req, res) => {
  const userId = req.userId;
  const taskId = req.params.id;

  db.query(
    'DELETE FROM tasks WHERE id = ? AND user_id = ?',
    [taskId, userId],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Error al eliminar tarea' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ 
          message: 'Tarea no encontrada' 
        });
      }

      res.json({
        message: 'Tarea eliminada exitosamente'
      });
    }
  );
};

module.exports = { getTasks, createTask, updateTask, deleteTask };