import { useState } from 'react';
import { Check, Trash2, Calendar, AlertCircle, Clock, CheckCircle2, Edit, X, Save } from 'lucide-react';

const PRIORITY_STYLES = {
  low:    'bg-green-100 text-green-700 border-green-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  high:   'bg-red-100 text-red-700 border-red-200',
};

const PRIORITY_ICONS = {
  high:   <AlertCircle className="w-4 h-4" />,
  medium: <Clock className="w-4 h-4" />,
  low:    <CheckCircle2 className="w-4 h-4" />,
};

const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

const getTodayString = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const formatDateForInput = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const isDueDateOverdue = (dueDateStr) => {
  if (!dueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateStr);
  due.setHours(0, 0, 0, 0);
  return due < today;
};

const isDueDateToday = (dueDateStr) => {
  if (!dueDateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dueDateStr);
  due.setHours(0, 0, 0, 0);
  return due.getTime() === today.getTime();
};

const TaskCard = ({ task, onToggle, onDelete, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title:       task.title,
    description: task.description || '',
    priority:    task.priority,
    due_date:    formatDateForInput(task.due_date),
  });

  const isCompleted = task.status === 'completed';
  const priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);
  const overdue  = !isCompleted && isDueDateOverdue(task.due_date);
  const dueToday = !isCompleted && isDueDateToday(task.due_date);
  const today    = getTodayString();

  const handleSave = async () => {
    if (!editData.title.trim()) return;
    if (editData.due_date && editData.due_date < today) {
        return;
      }
    await onEdit(task.id, editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData({
      title:       task.title,
      description: task.description || '',
      priority:    task.priority,
      due_date:    formatDateForInput(task.due_date),
    });
    setIsEditing(false);
  };

  // ── MODO EDICIÓN ──────────────────────────────────────────
  if (isEditing) {
    return (
      <div className="bg-white rounded-2xl shadow-md p-6 border-2 border-blue-300 transition-all duration-200">
        <div className="space-y-4">

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Title *</label>
            <input
              type="text"
              value={editData.title}
              onChange={(e) => setEditData({ ...editData, title: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-800 font-medium"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Description</label>
            <textarea
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all resize-none text-slate-700"
              rows="2"
              placeholder="Add a description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Priority</label>
              <select
                value={editData.priority}
                onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1 uppercase tracking-wide">Due Date</label>
              <input
                type="date"
                value={editData.due_date}
                min={today}
                onChange={(e) => setEditData({ ...editData, due_date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-slate-700"
              />
              {editData.due_date && editData.due_date < today && (
              <p className="text-xs text-red-500 mt-1">La fecha no puede ser anterior a hoy</p>
             )}
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              onClick={handleSave}
              disabled={!editData.title.trim()}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-semibold hover:shadow-md hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:scale-100"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
            <button
              onClick={handleCancel}
              className="flex items-center gap-2 px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-medium hover:bg-slate-200 transition-all duration-200"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── MODO VISTA ────────────────────────────────────────────
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm p-6 border transition-all duration-200 hover:shadow-md ${
        isCompleted
          ? 'border-green-200 bg-green-50/50'
          : overdue
          ? 'border-red-200 bg-red-50/30'
          : 'border-slate-200'
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox */}
        <button
          onClick={() => onToggle(task)}
          className={`flex-shrink-0 w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-200 ${
            isCompleted
              ? 'bg-green-500 border-green-500'
              : 'border-slate-300 hover:border-blue-500'
          }`}
        >
          {isCompleted && <Check className="w-4 h-4 text-white" />}
        </button>

        {/* Contenido */}
        <div className="flex-1 min-w-0">
          <h3 className={`text-lg font-semibold mb-2 ${isCompleted ? 'line-through text-slate-400' : 'text-slate-800'}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-slate-600 mb-3">{task.description}</p>
          )}
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border ${PRIORITY_STYLES[task.priority]}`}>
              {PRIORITY_ICONS[task.priority]}
              {priorityLabel} Priority
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
              <Calendar className="w-3 h-3" />
              {formatDate(task.created_at)}
            </span>
            {task.due_date && (
              <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold border ${
                isCompleted
                  ? 'bg-slate-100 text-slate-400 border-slate-200'
                  : overdue
                  ? 'bg-red-100 text-red-600 border-red-200'
                  : dueToday
                  ? 'bg-orange-100 text-orange-600 border-orange-200'
                  : 'bg-blue-100 text-blue-600 border-blue-200'
              }`}>
                <Clock className="w-3 h-3" />
                {overdue ? 'Overdue · ' : dueToday ? 'Due today · ' : 'Due · '}
                {formatDate(task.due_date)}
              </span>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {!isCompleted && (
            <button
              onClick={() => setIsEditing(true)}
              className="p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-all duration-200"
            >
              <Edit className="w-5 h-5" />
            </button>
          )}
          <button
            onClick={() => onDelete(task.id)}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;