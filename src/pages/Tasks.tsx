import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../lib/dbService';
import type { Task } from '../lib/dbService';
import {
  Plus,
  Search,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Circle,
  Trash2,
  Edit3,
  Loader2,
  X,
} from 'lucide-react';

export const Tasks: React.FC = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states (Create)
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [dueDate, setDueDate] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Edit states
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editPriority, setEditPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [editDueDate, setEditDueDate] = useState('');

  // Filters & Search
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'due_date' | 'priority' | 'created_at'>('created_at');

  const loadTasks = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await dbService.getTasks(user.id);
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [user]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim()) return;

    try {
      const newTask = await dbService.createTask({
        user_id: user.id,
        title: title.trim(),
        description: description.trim() || null,
        priority,
        completed: false,
        due_date: dueDate || null,
      });
      setTasks((prev) => [newTask, ...prev]);
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    try {
      const updated = await dbService.updateTask(task.id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartEdit = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditPriority(task.priority);
    setEditDueDate(task.due_date || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask || !editTitle.trim()) return;

    try {
      const updated = await dbService.updateTask(editingTask.id, {
        title: editTitle.trim(),
        description: editDescription.trim() || null,
        priority: editPriority,
        due_date: editDueDate || null,
      });
      setTasks((prev) => prev.map((t) => (t.id === editingTask.id ? updated : t)));
      setEditingTask(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await dbService.deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Filter and Sort implementation
  const filteredTasks = tasks
    .filter((task) => {
      // 1. Search term
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase()));
      
      // 2. Status filter
      const matchesStatus = statusFilter === 'all' 
        ? true 
        : statusFilter === 'completed' 
        ? task.completed 
        : !task.completed;

      // 3. Priority filter
      const matchesPriority = priorityFilter === 'all' ? true : task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      if (sortBy === 'due_date') {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      if (sortBy === 'priority') {
        const priorityWeights = { high: 3, medium: 2, low: 1 };
        return priorityWeights[b.priority] - priorityWeights[a.priority];
      }
      // default: created_at desc
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 text-zinc-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Tasks</h1>
          <p className="text-zinc-400 text-xs mt-0.5">Manage details and priorities.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary py-2 self-start flex items-center gap-2"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAddForm ? 'Cancel' : 'New Task'}
        </button>
      </div>

      {/* CREATE TASK SLIDE DOWN */}
      {showAddForm && (
        <form
          onSubmit={handleCreateTask}
          className="p-5 bg-zinc-950/40 border border-zinc-800 rounded-2xl space-y-4 animate-slide-down"
        >
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Task Title
              </label>
              <input
                type="text"
                required
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Description / Notes
              </label>
              <textarea
                placeholder="Add optional notes..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="input-field resize-none text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="input-field cursor-pointer"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="input-field cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2 border-t border-zinc-900">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="btn-secondary py-1.5 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary py-1.5 text-xs">
              Add Task
            </button>
          </div>
        </form>
      )}

      {/* SEARCH AND FILTERS BAR */}
      <div className="flex flex-col md:flex-row gap-3 items-center bg-zinc-950/20 p-3 rounded-xl border border-zinc-900">
        
        {/* Search */}
        <div className="relative w-full md:flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-9 w-full bg-zinc-950/40"
          />
        </div>

        {/* Filters Select boxes */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Status */}
          <div className="flex items-center gap-1.5 bg-zinc-950/40 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs">
            <span className="text-zinc-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-transparent text-zinc-300 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {/* Priority */}
          <div className="flex items-center gap-1.5 bg-zinc-950/40 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs">
            <span className="text-zinc-500">Priority:</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-transparent text-zinc-300 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 bg-zinc-950/40 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs">
            <span className="text-zinc-500">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-zinc-300 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="created_at">Date Created</option>
              <option value="due_date">Due Date</option>
              <option value="priority">Priority</option>
            </select>
          </div>
        </div>
      </div>

      {/* TASKS LIST */}
      <div className="space-y-2">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 bg-zinc-950/10 border border-dashed border-zinc-850 rounded-2xl">
            <AlertCircle className="h-8 w-8 text-zinc-650 mx-auto mb-2.5" />
            <p className="text-zinc-400 text-sm font-semibold">No tasks match your criteria.</p>
            <p className="text-zinc-600 text-xs mt-1">Try clearing your filters or create a new task.</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="group p-4 bg-zinc-900/20 hover:bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 rounded-xl transition-all duration-150 flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                
                {/* Complete Toggle Button */}
                <button
                  onClick={() => handleToggleComplete(task)}
                  className="mt-1 text-zinc-500 hover:text-zinc-300 transition-colors flex-shrink-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="h-5 w-5 text-zinc-300 fill-zinc-850" />
                  ) : (
                    <Circle className="h-5 w-5" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <h3
                    className={`text-sm font-semibold text-zinc-100 truncate ${
                      task.completed ? 'line-through text-zinc-500 font-medium' : ''
                    }`}
                  >
                    {task.title}
                  </h3>
                  
                  {task.description && (
                    <p className={`text-xs text-zinc-500 mt-1 line-clamp-2 leading-relaxed ${task.completed ? 'text-zinc-600' : ''}`}>
                      {task.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3 mt-2.5">
                    {/* Priority Badge */}
                    <span
                      className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${
                        task.priority === 'high'
                          ? 'bg-red-950/40 text-red-400 border-red-900/30'
                          : task.priority === 'medium'
                          ? 'bg-amber-950/40 text-amber-400 border-amber-900/30'
                          : 'bg-zinc-900 text-zinc-400 border-zinc-850'
                      }`}
                    >
                      {task.priority}
                    </span>

                    {/* Due Date badge */}
                    {task.due_date && (
                      <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Due: {task.due_date}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150 flex-shrink-0">
                <button
                  onClick={() => handleStartEdit(task)}
                  className="p-1.5 bg-zinc-900 border border-zinc-850 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 rounded-lg transition-all"
                  title="Edit task"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteTask(task.id)}
                  className="p-1.5 bg-zinc-900 border border-zinc-850 hover:border-red-950 text-zinc-400 hover:text-red-400 rounded-lg transition-all"
                  title="Delete task"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* EDIT MODAL */}
      {editingTask && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-md glass-panel p-6 rounded-2xl border border-zinc-850 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-zinc-900">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit3 className="h-4 w-4 text-zinc-400" />
                Edit Task
              </h3>
              <button
                onClick={() => setEditingTask(null)}
                className="text-xs text-zinc-500 hover:text-zinc-300"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                  Description / Notes
                </label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  className="input-field resize-none text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                    Priority
                  </label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as any)}
                    className="input-field cursor-pointer"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-zinc-900 mt-5">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="btn-secondary py-1.5 text-xs"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary py-1.5 text-xs">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
