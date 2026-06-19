import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../lib/dbService';
import type { Learning } from '../lib/dbService';
import {
  Plus,
  Calendar,
  Hourglass,
  ExternalLink,
  Trash2,
  Flame,
  AlertCircle,
  Loader2,
  X,
  History,
  GraduationCap,
} from 'lucide-react';

export const LearningTracker: React.FC = () => {
  const { user } = useAuth();
  const [learningLogs, setLearningLogs] = useState<Learning[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [topic, setTopic] = useState('');
  const [minutes, setMinutes] = useState(30);
  const [resource, setResource] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const loadLearning = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await dbService.getLearning(user.id);
      setLearningLogs(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLearning();
  }, [user]);

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !topic.trim()) return;

    try {
      const newLog = await dbService.createLearning({
        user_id: user.id,
        topic: topic.trim(),
        minutes_spent: Number(minutes),
        resource: resource.trim() || null,
        date: new Date().toISOString().split('T')[0],
      });
      setLearningLogs((prev) => [newLog, ...prev]);
      setTopic('');
      setMinutes(30);
      setResource('');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLog = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this study session?')) return;
    try {
      await dbService.deleteLearning(id);
      setLearningLogs((prev) => prev.filter((log) => log.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // STREAK CALCULATION
  const calculateStreak = (logs: Learning[]): number => {
    if (logs.length === 0) return 0;
    
    const uniqueDates = Array.from(new Set(logs.map((l) => l.date))).sort(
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

  // AGGREGATED METRICS
  const totalMinutes = learningLogs.reduce((acc, curr) => acc + curr.minutes_spent, 0);
  const totalHours = (totalMinutes / 60).toFixed(1);
  const streak = calculateStreak(learningLogs);
  const totalSessions = learningLogs.length;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-6 w-6 text-zinc-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Learning Tracker</h1>
          <p className="text-zinc-400 text-xs mt-0.5">Track your study topics, resources, and consistency.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary py-2 self-start flex items-center gap-2"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showAddForm ? 'Cancel' : 'Log Session'}
        </button>
      </div>

      {/* METRIC CARD STATS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        
        {/* Hours Studied */}
        <div className="p-4 bg-zinc-900/30 border border-zinc-850 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-350">
            <Hourglass className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider">Total Studied</p>
            <p className="text-xl font-bold text-zinc-200 mt-0.5">{totalHours} <span className="text-xs font-semibold text-zinc-500">hours</span></p>
          </div>
        </div>

        {/* Learning Streak */}
        <div className="p-4 bg-zinc-900/30 border border-zinc-850 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-amber-500">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider">Learning Streak</p>
            <p className="text-xl font-bold text-zinc-200 mt-0.5">{streak} <span className="text-xs font-semibold text-zinc-500">days</span></p>
          </div>
        </div>

        {/* Total Logged Sessions */}
        <div className="p-4 bg-zinc-900/30 border border-zinc-850 rounded-xl flex items-center gap-4">
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl text-sky-400">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-zinc-550 uppercase tracking-wider">Study Sessions</p>
            <p className="text-xl font-bold text-zinc-200 mt-0.5">{totalSessions} <span className="text-xs font-semibold text-zinc-500">logged</span></p>
          </div>
        </div>
      </div>

      {/* STUDY SESSION FORM */}
      {showAddForm && (
        <form
          onSubmit={handleCreateLog}
          className="p-5 bg-zinc-950/40 border border-zinc-800 rounded-2xl space-y-4 animate-slide-down"
        >
          <div>
            <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
              Topic Studied
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Redux Toolkit Middleware or Docker basics"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Minutes Spent
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="30"
                value={minutes}
                onChange={(e) => setMinutes(Number(e.target.value))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                Resource Used
              </label>
              <input
                type="text"
                placeholder="e.g. YouTube tutorial, Book chapter"
                value={resource}
                onChange={(e) => setResource(e.target.value)}
                className="input-field"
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
              Log Session
            </button>
          </div>
        </form>
      )}

      {/* DAILY HISTORY LIST */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <h2 className="text-base font-bold text-white font-sans flex items-center gap-2">
          <History className="h-4.5 w-4.5 text-zinc-400" />
          Study History
        </h2>

        <div className="divide-y divide-zinc-900">
          {learningLogs.length === 0 ? (
            <div className="text-center py-10 text-zinc-500">
              <AlertCircle className="h-8 w-8 text-zinc-650 mx-auto mb-2" />
              <p className="text-sm font-semibold">No learning activities logged yet.</p>
              <p className="text-xs text-zinc-600 mt-0.5">Use the 'Log Session' button to save your study stats.</p>
            </div>
          ) : (
            learningLogs.map((log) => (
              <div
                key={log.id}
                className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-4 group"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-zinc-200 truncate">{log.topic}</h4>
                  
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-zinc-500 font-medium">
                    <span className="flex items-center gap-1">
                      <Hourglass className="h-3 w-3" />
                      {log.minutes_spent} minutes
                    </span>
                    {log.resource && (
                      <span className="flex items-center gap-1">
                        <ExternalLink className="h-3 w-3" />
                        {log.resource}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-[10px]">
                      <Calendar className="h-3 w-3" />
                      {log.date}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleDeleteLog(log.id)}
                  className="p-1.5 bg-zinc-950/20 border border-zinc-900 hover:border-red-950 text-zinc-555 hover:text-red-400 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 flex-shrink-0"
                  title="Delete log"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
