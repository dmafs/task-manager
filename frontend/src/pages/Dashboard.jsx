import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { tasksAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { Plus, AlertCircle, LogOut } from 'lucide-react';

import DashboardHeader from '../components/DashboardHeader';
import StatsGrid from '../components/StatsGrid';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'medium', due_date: '' });

  useEffect(() => { loadTasks(); }, []);

  const loadTasks = async () => {
    try {
      const response = await tasksAPI.getAll();
      setTasks(response.data.tasks);
    } catch {
      toast.error('Error al cargar las tareas');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return toast.error('El título es obligatorio');
    try {
      await tasksAPI.create(newTask);
      toast.success('¡Tarea creada exitosamente!');
      setNewTask({ title: '', description: '', priority: 'medium', due_date: '' });
      setShowForm(false);
      loadTasks();
    } catch {
      toast.error('Error al crear la tarea');
    }
  };

  const handleEditTask = async (taskId, updatedData) => {
    try {
      await tasksAPI.update(taskId, updatedData);
      toast.success('Tarea actualizada');
      loadTasks();
    } catch {
      toast.error('Error al actualizar la tarea');
    }
  };

  const handleToggleStatus = async (task) => {
    try {
      const newStatus = task.status === 'pending' ? 'completed' : 'pending';
      await tasksAPI.update(task.id, { status: newStatus });
      toast(newStatus === 'completed' ? '¡Tarea completada! 🎉' : 'Tarea marcada como pendiente');
      loadTasks();
    } catch {
      toast.error('Error al actualizar la tarea');
    }
  };

  const handleDeleteTask = (taskId) => {
    toast.dismiss('delete-confirm');
    toast((t) => (
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-5 h-5 text-red-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">Delete Task</p>
            <p className="text-sm text-slate-600">This action cannot be undone.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium">
            Cancel
          </button>
          <button
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                await tasksAPI.delete(taskId);
                toast.success('Task deleted');
                loadTasks();
              } catch {
                toast.error('Error deleting task');
              }
            }}
            className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 font-medium"
          >
            Delete
          </button>
        </div>
      </div>
    ), {id: 'delete-confirm', duration: Infinity, style: { maxWidth: '500px' } });
  };

  const handleLogout = () => {
    toast((t) => (
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
            <LogOut className="w-5 h-5 text-yellow-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">Logout</p>
            <p className="text-sm text-slate-600">Are you sure you want to logout?</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => toast.dismiss(t.id)} className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 font-medium">
            Cancel
          </button>
          <button
            onClick={() => { toast.dismiss(t.id); logout(); navigate('/login'); }}
            className="flex-1 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    ), { duration: Infinity, style: { maxWidth: '500px' } });
  };

  const stats = {
    total:     tasks.length,
    completed: tasks.filter(t => t.status === 'completed').length,
    pending:   tasks.filter(t => t.status === 'pending').length,
    high:      tasks.filter(t => t.priority === 'high' && t.status === 'pending').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-600 font-medium">Cargando tareas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Toaster position="top-right" />

      <DashboardHeader user={user} onLogout={handleLogout} />

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <StatsGrid stats={stats} />

        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 font-semibold"
          >
            <Plus className="w-5 h-5" />
            {showForm ? 'Cancel' : 'New Task'}
          </button>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <div className={`w-full lg:w-1/3 lg:sticky lg:top-24 transition-all duration-300 ${!showForm && 'hidden lg:block opacity-40 pointer-events-none'}`}>
            {showForm ? (
              <TaskForm newTask={newTask} onChange={setNewTask} onSubmit={handleCreateTask} />
            ) : (
              <div className="hidden lg:flex flex-col items-center justify-center h-64 bg-slate-100/50 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400">
                <Plus className="w-8 h-8 mb-2 opacity-20" />
                <p className="text-sm font-medium">Click "New Task" to begin</p>
              </div>
            )}
          </div>

          <div className="flex-1 w-full">
            <TaskList
              tasks={tasks}
              onToggle={handleToggleStatus}
              onDelete={handleDeleteTask}
              onEdit={handleEditTask}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;