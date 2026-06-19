import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../lib/dbService';
import type { Task, Goal, Learning, Journal } from '../lib/dbService';
import {
  Plus,
  Flame,
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  BookOpen,
  Target,
  Smile,
  Circle,
  Loader2,
  PenLine,
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [learning, setLearning] = useState<Learning[]>([]);
  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);


  // Modals state
  const [activeModal, setActiveModal] = useState<'task' | 'goal' | 'learning' | 'journal' | null>(null);

  // Form states
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTargetDate, setGoalTargetDate] = useState('');

  const [learnTopic, setLearnTopic] = useState('');
  const [learnMinutes, setLearnMinutes] = useState(30);
  const [learnResource, setLearnResource] = useState('');

  const [journalContent, setJournalContent] = useState('');
  const [journalMood, setJournalMood] = useState<'happy' | 'neutral' | 'sad' | 'focused' | 'tired' | 'excited' | 'anxious'>('focused');

  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [fetchedTasks, fetchedGoals, fetchedLearning, fetchedJournals] = await Promise.all([
        dbService.getTasks(user.id),
        dbService.getGoals(user.id),
        dbService.getLearning(user.id),
        dbService.getJournal(user.id),
      ]);
      setTasks(fetchedTasks);
      setGoals(fetchedGoals);
      setLearning(fetchedLearning);
      setJournals(fetchedJournals);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  // STREAK CALCULATION
  const calculateStreak = (learningLogs: Learning[]): number => {
    if (learningLogs.length === 0) return 0;
    
    // Sort unique dates descending
    const uniqueDates = Array.from(new Set(learningLogs.map((l) => l.date))).sort(
      (a, b) => new Date(b).getTime() - new Date(a).getTime()
    );

    const todayStr = new Date().toISOString().split('T')[0];
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (uniqueDates[0] !== todayStr && uniqueDates[0] !== yesterdayStr) {
      return 0;
    }

    let streak = 0;
    const currentDate = new Date(uniqueDates[0]);

    for (let i = 0; i < uniqueDates.length; i++) {
      const logDateStr = uniqueDates[i];
      const expectedDateStr = currentDate.toISOString().split('T')[0];

      if (logDateStr === expectedDateStr) {
        streak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  };

  const handleToggleTask = async (task: Task) => {
    try {
      const updated = await dbService.updateTask(task.id, { completed: !task.completed });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? updated : t)));
    } catch (err) {
      console.error('Failed to toggle task:', err);
    }
  };

  // SUBMIT HANDLERS
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !taskTitle.trim()) return;
    setSubmitting(true);
    try {
      const newTask = await dbService.createTask({
        user_id: user.id,
        title: taskTitle.trim(),
        description: '',
        priority: taskPriority,
        completed: false,
        due_date: taskDueDate || null,
      });
      setTasks((prev) => [newTask, ...prev]);
      setTaskTitle('');
      setTaskPriority('medium');
      setTaskDueDate('');
      setActiveModal(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !goalTitle.trim()) return;
    setSubmitting(true);
    try {
      const newGoal = await dbService.createGoal({
        user_id: user.id,
        title: goalTitle.trim(),
        progress: 0,
        target_date: goalTargetDate || null,
        status: 'in_progress',
      });
      setGoals((prev) => [newGoal, ...prev]);
      setGoalTitle('');
      setGoalTargetDate('');
      setActiveModal(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogLearning = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !learnTopic.trim()) return;
    setSubmitting(true);
    try {
      const newLearning = await dbService.createLearning({
        user_id: user.id,
        topic: learnTopic.trim(),
        minutes_spent: Number(learnMinutes),
        resource: learnResource.trim() || null,
        date: new Date().toISOString().split('T')[0],
      });
      setLearning((prev) => [newLearning, ...prev]);
      setLearnTopic('');
      setLearnMinutes(30);
      setLearnResource('');
      setActiveModal(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogJournal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !journalContent.trim()) return;
    setSubmitting(true);
    try {
      const newJournal = await dbService.createJournal({
        user_id: user.id,
        content: journalContent.trim(),
        mood: journalMood,
      });
      setJournals((prev) => [newJournal, ...prev]);
      setJournalContent('');
      setJournalMood('focused');
      setActiveModal(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // AGGREGATES
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter((t) => t.due_date === todayStr || (!t.completed && t.due_date && t.due_date < todayStr));
  const completedTodayTasks = todayTasks.filter((t) => t.completed).length;
  const activeGoals = goals.filter((g) => g.status !== 'completed');
  const streak = calculateStreak(learning);
  const totalMinutes = learning.reduce((acc, curr) => acc + curr.minutes_spent, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const moodEmojis: Record<'happy' | 'neutral' | 'sad' | 'focused' | 'tired' | 'excited' | 'anxious', string> = {
    happy: '😊',
    neutral: '😐',
    sad: '😔',
    focused: '🧠',
    tired: '😴',
    excited: '🤩',
    anxious: '😰',
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 text-zinc-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* 1. WELCOME & STATS OVERVIEW */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 border-b border-zinc-800/50 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
            Welcome back, {user?.email?.split('@')[0]}
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Here is how your day is shaping up.</p>
        </div>

        {/* Aggregated Stats Row */}
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="bg-zinc-900/40 border border-zinc-800 px-4 py-2 rounded-xl flex items-center gap-3">
            <div className="p-1.5 bg-zinc-800/80 rounded-lg text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Tasks</p>
              <p className="text-sm font-semibold text-zinc-200">
                {completedTodayTasks}/{todayTasks.length} Done
              </p>
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-800 px-4 py-2 rounded-xl flex items-center gap-3">
            <div className="p-1.5 bg-zinc-800/80 rounded-lg text-amber-500">
              <Flame className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Streak</p>
              <p className="text-sm font-semibold text-zinc-200">{streak} Days</p>
            </div>
          </div>

          <div className="bg-zinc-900/40 border border-zinc-800 px-4 py-2 rounded-xl flex items-center gap-3">
            <div className="p-1.5 bg-zinc-800/80 rounded-lg text-sky-400">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Learned</p>
              <p className="text-sm font-semibold text-zinc-200">{totalHours} hrs</p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. QUICK ADD ACTION PANEL */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveModal('task')}
          className="flex items-center justify-between p-3.5 bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-800 rounded-xl transition-all duration-200 group text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-900 border border-zinc-800 text-zinc-400 group-hover:text-zinc-200 group-hover:border-zinc-700 rounded-lg transition-colors">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-300">Add Task</h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">To your checklist</p>
            </div>
          </div>
          <Plus className="h-4 w-4 text-zinc-500 group-hover:text-zinc-300 group-hover:translate-x-0.5 transition-all" />
        </button>

        <button
          onClick={() => setActiveModal('goal')}
          className="flex items-center justify-between p-3.5 bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-800 rounded-xl transition-all duration-200 group text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-900 border border-zinc-800 text-zinc-400 group-hover:text-zinc-200 group-hover:border-zinc-700 rounded-lg transition-colors">
              <Target className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-300">Set Goal</h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">Define new target</p>
            </div>
          </div>
          <Plus className="h-4 w-4 text-zinc-500 group-hover:text-zinc-300 group-hover:translate-x-0.5 transition-all" />
        </button>

        <button
          onClick={() => setActiveModal('learning')}
          className="flex items-center justify-between p-3.5 bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-800 rounded-xl transition-all duration-200 group text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-900 border border-zinc-800 text-zinc-400 group-hover:text-zinc-200 group-hover:border-zinc-700 rounded-lg transition-colors">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-300">Log Study</h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">Track topic & time</p>
            </div>
          </div>
          <Plus className="h-4 w-4 text-zinc-500 group-hover:text-zinc-300 group-hover:translate-x-0.5 transition-all" />
        </button>

        <button
          onClick={() => setActiveModal('journal')}
          className="flex items-center justify-between p-3.5 bg-zinc-900/30 hover:bg-zinc-900/60 border border-zinc-800 rounded-xl transition-all duration-200 group text-left"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-zinc-900 border border-zinc-800 text-zinc-400 group-hover:text-zinc-200 group-hover:border-zinc-700 rounded-lg transition-colors">
              <PenLine className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-300">Journal Entry</h3>
              <p className="text-[11px] text-zinc-500 mt-0.5">Record mood & thoughts</p>
            </div>
          </div>
          <Plus className="h-4 w-4 text-zinc-500 group-hover:text-zinc-300 group-hover:translate-x-0.5 transition-all" />
        </button>
      </div>

      {/* 3. COLUMNS CONTENT: TASKS & GOALS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Today's Tasks */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col h-[380px]">
          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-zinc-300" />
              <h2 className="text-lg font-bold text-white font-sans">Today's Tasks</h2>
            </div>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 group font-medium"
            >
              View all
              <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-2">
            {todayTasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 text-zinc-500">
                <Smile className="h-8 w-8 mb-2 text-zinc-650" />
                <p className="text-sm font-medium">All tasks cleared for today!</p>
                <p className="text-xs text-zinc-600 mt-0.5">Enjoy your free time or add a task above.</p>
              </div>
            ) : (
              todayTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-start gap-3 p-3 bg-zinc-950/40 hover:bg-zinc-950/70 border border-zinc-850 rounded-xl transition-all duration-150"
                >
                  <button
                    onClick={() => handleToggleTask(task)}
                    className="mt-0.5 text-zinc-500 hover:text-zinc-300 transition-colors flex-shrink-0"
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-zinc-300 fill-zinc-800" />
                    ) : (
                      <Circle className="h-4.5 w-4.5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-medium text-zinc-200 truncate ${
                        task.completed ? 'line-through text-zinc-500' : ''
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${
                          task.priority === 'high'
                            ? 'bg-red-950/50 text-red-400 border border-red-900/30'
                            : task.priority === 'medium'
                            ? 'bg-amber-950/50 text-amber-400 border border-amber-900/30'
                            : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                        }`}
                      >
                        {task.priority}
                      </span>
                      {task.due_date && (
                        <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {task.due_date === todayStr ? 'Today' : task.due_date}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Active Goals */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col h-[380px]">
          <div className="flex items-center justify-between mb-4 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-zinc-300" />
              <h2 className="text-lg font-bold text-white font-sans">Active Goals</h2>
            </div>
            <button
              onClick={() => onNavigate('goals')}
              className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 group font-medium"
            >
              View all
              <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 space-y-3">
            {activeGoals.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 text-zinc-500">
                <Target className="h-8 w-8 mb-2 text-zinc-650" />
                <p className="text-sm font-medium">No active goals found.</p>
                <p className="text-xs text-zinc-600 mt-0.5">Dream big and outline a goal above.</p>
              </div>
            ) : (
              activeGoals.map((goal) => (
                <div
                  key={goal.id}
                  className="p-3.5 bg-zinc-950/40 border border-zinc-850 rounded-xl space-y-2.5"
                >
                  <div className="flex justify-between items-start gap-3">
                    <h3 className="text-sm font-semibold text-zinc-200 line-clamp-1">{goal.title}</h3>
                    <span className="text-[11px] font-bold text-zinc-400 bg-zinc-900 border border-zinc-800 px-1.5 py-0.5 rounded">
                      {goal.progress}%
                    </span>
                  </div>
                  
                  {/* Progress bar container */}
                  <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-850">
                    <div
                      className="bg-zinc-300 h-full rounded-full transition-all duration-500"
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-zinc-500">
                    <span>Progress Tracker</span>
                    {goal.target_date && (
                      <span className="flex items-center gap-1 font-medium">
                        <Calendar className="h-3 w-3" />
                        Target: {goal.target_date}
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 4. RECENT JOURNAL ENTRIES */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <PenLine className="h-5 w-5 text-zinc-300" />
            <h2 className="text-lg font-bold text-white font-sans">Recent Journal Entries</h2>
          </div>
          <button
            onClick={() => onNavigate('journal')}
            className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 group font-medium"
          >
            Open Journal
            <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {journals.slice(0, 2).length === 0 ? (
            <div className="col-span-2 py-8 flex flex-col items-center justify-center text-center text-zinc-500">
              <PenLine className="h-7 w-7 mb-2 text-zinc-650" />
              <p className="text-sm font-medium">Your journal is clean.</p>
              <p className="text-xs text-zinc-600 mt-0.5">Pen down your current state or reflections.</p>
            </div>
          ) : (
            journals.slice(0, 2).map((entry) => (
              <div
                key={entry.id}
                className="p-4 bg-zinc-950/40 hover:bg-zinc-950/60 border border-zinc-850 rounded-xl flex flex-col justify-between transition-colors duration-150 h-[140px]"
              >
                <p className="text-xs text-zinc-400 line-clamp-4 leading-relaxed italic">
                  "{entry.content}"
                </p>
                <div className="flex items-center justify-between border-t border-zinc-900/60 pt-2.5 mt-2">
                  <span className="text-[10px] text-zinc-500 font-medium">
                    {new Date(entry.created_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  {entry.mood && (
                    <span className="text-xs flex items-center gap-1 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded-full font-medium text-zinc-300">
                      <span className="scale-90">{moodEmojis[entry.mood]}</span>
                      <span className="text-[10px] capitalize">{entry.mood}</span>
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ========================================================
          QUICK ADD MODALS (SELF-CONTAINED BACKDROP LAYERS)
         ======================================================== */}
      {activeModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            className="w-full max-w-md glass-panel p-6 rounded-2xl border border-zinc-850 shadow-2xl relative animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-5 pb-3 border-b border-zinc-900">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-zinc-400" />
                {activeModal === 'task' && 'Quick Add Task'}
                {activeModal === 'goal' && 'Quick Add Goal'}
                {activeModal === 'learning' && 'Quick Log Study Session'}
                {activeModal === 'journal' && 'Quick Journal Entry'}
              </h3>
              <button
                onClick={() => {
                  setActiveModal(null);
                }}
                className="text-xs text-zinc-500 hover:text-zinc-300 border border-zinc-900 bg-zinc-950 px-2 py-1 rounded"
              >
                Close
              </button>
            </div>

            {/* Modal Forms */}
            
            {/* A. TASK FORM */}
            {activeModal === 'task' && (
              <form onSubmit={handleAddTask} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Task Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Wrap up project requirements doc"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="input-field"
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Priority
                    </label>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value as any)}
                      className="input-field cursor-pointer"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                      className="input-field cursor-pointer"
                    />
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="w-full btn-primary py-2.5 mt-2">
                  {submitting ? 'Creating...' : 'Create Task'}
                </button>
              </form>
            )}

            {/* B. GOAL FORM */}
            {activeModal === 'goal' && (
              <form onSubmit={handleAddGoal} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Goal Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Finish reading 'Atomic Habits'"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    className="input-field"
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Target Date
                  </label>
                  <input
                    type="date"
                    value={goalTargetDate}
                    onChange={(e) => setGoalTargetDate(e.target.value)}
                    className="input-field cursor-pointer"
                  />
                </div>

                <button type="submit" disabled={submitting} className="w-full btn-primary py-2.5 mt-2">
                  {submitting ? 'Creating...' : 'Set Goal'}
                </button>
              </form>
            )}

            {/* C. LEARNING FORM */}
            {activeModal === 'learning' && (
              <form onSubmit={handleLogLearning} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Topic Studied
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Async generators in Javascript"
                    value={learnTopic}
                    onChange={(e) => setLearnTopic(e.target.value)}
                    className="input-field"
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Minutes Spent
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={learnMinutes}
                      onChange={(e) => setLearnMinutes(Number(e.target.value))}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                      Source / Resource
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. MDN docs"
                      value={learnResource}
                      onChange={(e) => setLearnResource(e.target.value)}
                      className="input-field"
                    />
                  </div>
                </div>

                <button type="submit" disabled={submitting} className="w-full btn-primary py-2.5 mt-2">
                  {submitting ? 'Logging...' : 'Log Session'}
                </button>
              </form>
            )}

            {/* D. JOURNAL FORM */}
            {activeModal === 'journal' && (
              <form onSubmit={handleLogJournal} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Mood
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                    {(Object.keys(moodEmojis) as Array<keyof typeof moodEmojis>).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setJournalMood(m)}
                        className={`py-2 rounded-xl text-lg flex flex-col items-center justify-center border transition-all ${
                          journalMood === m
                            ? 'bg-zinc-800 border-zinc-550 text-white'
                            : 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-900/60'
                        }`}
                        title={m}
                      >
                        <span>{moodEmojis[m]}</span>
                        <span className="text-[8px] mt-0.5 text-zinc-500 capitalize">{m}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                    Content / Reflections
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Reflect on your day, key victories, or obstacles..."
                    value={journalContent}
                    onChange={(e) => setJournalContent(e.target.value)}
                    className="input-field resize-none leading-relaxed text-xs"
                    autoFocus
                  />
                </div>

                <button type="submit" disabled={submitting} className="w-full btn-primary py-2.5 mt-2">
                  {submitting ? 'Writing...' : 'Save Entry'}
                </button>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
