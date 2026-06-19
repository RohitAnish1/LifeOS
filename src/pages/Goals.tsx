import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../lib/dbService';
import type { Goal } from '../lib/dbService';
import {
  Plus,
  Calendar,
  Edit2,
  Trash2,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';

export const Goals: React.FC = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states (Create)
  const [title, setTitle] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Edit states
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editProgress, setEditProgress] = useState<number>(0);
  const [editTargetDate, setEditTargetDate] = useState('');
  const [editStatus, setEditStatus] = useState<'not_started' | 'in_progress' | 'completed'>('in_progress');

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | 'not_started' | 'in_progress' | 'completed'>('all');

  const loadGoals = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await dbService.getGoals(user.id);
      setGoals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGoals();
  }, [user]);

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !title.trim()) return;

    try {
      const newGoal = await dbService.createGoal({
        user_id: user.id,
        title: title.trim(),
        progress: 0,
        target_date: targetDate || null,
        status: 'in_progress',
      });
      setGoals((prev) => [newGoal, ...prev]);
      setTitle('');
      setTargetDate('');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStartEdit = (goal: Goal) => {
    setEditingGoal(goal);
    setEditTitle(goal.title);
    setEditProgress(goal.progress);
    setEditTargetDate(goal.target_date || '');
    setEditStatus(goal.status);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGoal || !editTitle.trim()) return;

    // Auto-update status to completed if progress is 100
    let finalStatus = editStatus;
    if (editProgress === 100) {
      finalStatus = 'completed';
    } else if (editProgress > 0 && finalStatus === 'not_started') {
      finalStatus = 'in_progress';
    }

    try {
      const updated = await dbService.updateGoal(editingGoal.id, {
        title: editTitle.trim(),
        progress: editProgress,
        target_date: editTargetDate || null,
        status: finalStatus,
      });
      setGoals((prev) => prev.map((g) => (g.id === editingGoal.id ? updated : g)));
      setEditingGoal(null);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this goal?')) return;
    try {
      await dbService.deleteGoal(id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Filter implementation
  const filteredGoals = goals.filter((goal) => {
    if (statusFilter === 'all') return true;
    return goal.status === statusFilter;
  });

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'not_started':
        return 'Not Started';
      case 'in_progress':
        return 'In Progress';
      case 'completed':
        return 'Completed';
      default:
        return status;
    }
  };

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
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Goals</h1>
          <p className="text-zinc-400 text-xs mt-0.5">Focus on what matters long-term.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary py-2 self-start flex items-center gap-2"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAddForm ? 'Cancel' : 'New Goal'}
        </button>
      </div>

      {/* CREATE GOAL PANEL */}
      {showAddForm && (
        <form
          onSubmit={handleCreateGoal}
          className="p-5 bg-zinc-950/40 border border-zinc-800 rounded-2xl space-y-4 animate-slide-down"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Goal Title
              </label>
              <input
                type="text"
                required
                placeholder="What is your core aspiration?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Target Date
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="input-field cursor-pointer"
              />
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
              Set Goal
            </button>
          </div>
        </form>
      )}

      {/* STATUS TABS FILTER */}
      <div className="flex items-center justify-between border-b border-zinc-900 pb-2">
        <div className="flex gap-1 overflow-x-auto">
          {(['all', 'not_started', 'in_progress', 'completed'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors capitalize ${
                statusFilter === tab
                  ? 'bg-zinc-900 text-zinc-100'
                  : 'text-zinc-550 hover:text-zinc-300'
              }`}
            >
              {tab === 'all' ? 'All Goals' : getStatusLabel(tab)}
            </button>
          ))}
        </div>
      </div>

      {/* GOALS CARD GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredGoals.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-zinc-950/10 border border-dashed border-zinc-850 rounded-2xl">
            <AlertCircle className="h-8 w-8 text-zinc-650 mx-auto mb-2.5" />
            <p className="text-zinc-400 text-sm font-semibold">No goals found here.</p>
            <p className="text-zinc-600 text-xs mt-1">Add a new goal above to start tracking progress.</p>
          </div>
        ) : (
          filteredGoals.map((goal) => (
            <div
              key={goal.id}
              className="p-5 bg-zinc-900/30 border border-zinc-850 hover:border-zinc-800 rounded-xl transition-all duration-300 flex flex-col justify-between group space-y-4"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-4">
                  <h3 className="text-sm font-bold text-zinc-150 line-clamp-2 leading-snug">
                    {goal.title}
                  </h3>
                  
                  {/* Action buttons (hover) */}
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button
                      onClick={() => handleStartEdit(goal)}
                      className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors"
                      title="Edit Goal"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="p-1 text-zinc-500 hover:text-red-400 transition-colors"
                      title="Delete Goal"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded border ${
                      goal.status === 'completed'
                        ? 'bg-emerald-950/30 text-emerald-400 border-emerald-900/30'
                        : goal.status === 'in_progress'
                        ? 'bg-zinc-900 text-zinc-400 border-zinc-800'
                        : 'bg-zinc-950/50 text-zinc-600 border-zinc-900'
                    }`}
                  >
                    {getStatusLabel(goal.status)}
                  </span>
                </div>
              </div>

              {/* Progress and target */}
              <div className="space-y-2 pt-2 border-t border-zinc-900/60">
                <div className="flex justify-between items-center text-xs text-zinc-400">
                  <span className="font-medium">Progress</span>
                  <span className="font-bold">{goal.progress}%</span>
                </div>
                
                {/* Custom Progress bar */}
                <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden border border-zinc-850">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      goal.status === 'completed' ? 'bg-emerald-500' : 'bg-zinc-300'
                    }`}
                    style={{ width: `${goal.progress}%` }}
                  />
                </div>

                {goal.target_date && (
                  <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 pt-1">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Target: {goal.target_date}</span>
                  </div>
                )}
              </div>

            </div>
          ))
        )}
      </div>

      {/* EDIT GOAL MODAL */}
      {editingGoal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-md glass-panel p-6 rounded-2xl border border-zinc-850 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-zinc-900">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit2 className="h-4 w-4 text-zinc-400" />
                Edit Goal
              </h3>
              <button
                onClick={() => setEditingGoal(null)}
                className="text-xs text-zinc-500 hover:text-zinc-300"
              >
                Cancel
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                  Goal Title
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
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="input-field cursor-pointer"
                >
                  <option value="not_started">Not Started</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Progress Percentage
                  </label>
                  <span className="text-xs font-bold text-white">{editProgress}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={editProgress}
                  onChange={(e) => setEditProgress(Number(e.target.value))}
                  className="w-full accent-zinc-200 bg-zinc-800 rounded-lg cursor-pointer h-1.5"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  value={editTargetDate}
                  onChange={(e) => setEditTargetDate(e.target.value)}
                  className="input-field cursor-pointer"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-zinc-900 mt-5">
                <button
                  type="button"
                  onClick={() => setEditingGoal(null)}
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
