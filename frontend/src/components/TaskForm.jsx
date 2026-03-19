import { Plus } from 'lucide-react';

// Fecha mínima = hoy en formato YYYY-MM-DD
const getTodayString = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const TaskForm = ({ newTask, onChange, onSubmit }) => {
  const today = getTodayString();

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-200">
      <h3 className="text-xl font-bold text-slate-800 mb-6">Create New Task</h3>
      <form onSubmit={onSubmit} className="space-y-5">

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Title *</label>
          <input
            type="text"
            value={newTask.title}
            onChange={(e) => onChange({ ...newTask, title: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            placeholder="Enter task title..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Description</label>
          <textarea
            value={newTask.description}
            onChange={(e) => onChange({ ...newTask, description: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none"
            rows="3"
            placeholder="Add task description..."
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">Priority</label>
          <select
            value={newTask.priority}
            onChange={(e) => onChange({ ...newTask, priority: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Due Date <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="date"
            value={newTask.due_date || ''}
            min={today}
            onChange={(e) => onChange({ ...newTask, due_date: e.target.value })}
            className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700"
          />
          {newTask.due_date && (
            <button
              type="button"
              onClick={() => onChange({ ...newTask, due_date: '' })}
              className="mt-1 text-xs text-slate-400 hover:text-red-400 transition-colors"
            >
              Remove date
            </button>
          )}
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all duration-200 flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Create Task
        </button>
      </form>
    </div>
  );
};

export default TaskForm;