import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dbService } from '../lib/dbService';
import type { Journal } from '../lib/dbService';
import {
  PenLine,
  Search,
  Calendar,
  Trash2,
  AlertCircle,
  Loader2,
  X,
} from 'lucide-react';

export const JournalPage: React.FC = () => {
  const { user } = useAuth();
  const [journals, setJournals] = useState<Journal[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [content, setContent] = useState('');
  const [mood, setMood] = useState<'happy' | 'neutral' | 'sad' | 'focused' | 'tired' | 'excited' | 'anxious'>('focused');
  const [showAddForm, setShowAddForm] = useState(false);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [moodFilter, setMoodFilter] = useState<string>('all');

  const loadJournal = async () => {
    if (!user) return;
    try {
      setLoading(true);
      const data = await dbService.getJournal(user.id);
      setJournals(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJournal();
  }, [user]);

  const handleCreateEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !content.trim()) return;

    try {
      const newEntry = await dbService.createJournal({
        user_id: user.id,
        content: content.trim(),
        mood,
      });
      setJournals((prev) => [newEntry, ...prev]);
      setContent('');
      setMood('focused');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this journal entry?')) return;
    try {
      await dbService.deleteJournal(id);
      setJournals((prev) => prev.filter((entry) => entry.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // Filter journals
  const filteredJournals = journals.filter((entry) => {
    const matchesSearch = entry.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMood = moodFilter === 'all' ? true : entry.mood === moodFilter;
    return matchesSearch && matchesMood;
  });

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
    <div className="space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-sans">Journal</h1>
          <p className="text-zinc-400 text-xs mt-0.5">Pen down daily reflections and record your moods.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary py-2 self-start flex items-center gap-2"
        >
          {showAddForm ? <X className="h-4 w-4" /> : <PenLine className="h-4 w-4" />}
          {showAddForm ? 'Cancel' : 'New Entry'}
        </button>
      </div>

      {/* NEW ENTRY FORM */}
      {showAddForm && (
        <form
          onSubmit={handleCreateEntry}
          className="p-5 bg-zinc-950/40 border border-zinc-800 rounded-2xl space-y-4 animate-slide-down"
        >
          {/* Mood picker */}
          <div>
            <label className="block text-[11px] font-bold text-zinc-550 uppercase tracking-wider mb-2">
              Select Current Mood
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {(Object.keys(moodEmojis) as Array<keyof typeof moodEmojis>).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(m)}
                  className={`py-2 px-1 rounded-xl text-lg flex flex-col items-center justify-center border transition-all ${
                    mood === m
                      ? 'bg-zinc-800 border-zinc-550 text-white shadow-sm'
                      : 'bg-zinc-950/40 border-zinc-850 hover:bg-zinc-900/60'
                  }`}
                >
                  <span>{moodEmojis[m]}</span>
                  <span className="text-[9px] mt-0.5 text-zinc-500 capitalize">{m}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Textarea */}
          <div>
            <label className="block text-[11px] font-bold text-zinc-550 uppercase tracking-wider mb-1">
              Reflections
            </label>
            <textarea
              required
              rows={5}
              placeholder="Start typing your entry here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="input-field resize-none leading-relaxed text-sm font-sans"
            />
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
              Save Journal
            </button>
          </div>
        </form>
      )}

      {/* FILTER & SEARCH */}
      <div className="flex flex-col sm:flex-row gap-3 items-center bg-zinc-950/20 p-3 rounded-xl border border-zinc-900">
        
        {/* Search */}
        <div className="relative w-full sm:flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search entries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-9 w-full bg-zinc-950/40"
          />
        </div>

        {/* Mood filter */}
        <div className="flex items-center gap-1.5 bg-zinc-950/40 border border-zinc-800 rounded-lg px-2.5 py-1 text-xs w-full sm:w-auto">
          <span className="text-zinc-500">Filter Mood:</span>
          <select
            value={moodFilter}
            onChange={(e) => setMoodFilter(e.target.value)}
            className="bg-transparent text-zinc-300 font-semibold focus:outline-none cursor-pointer capitalize"
          >
            <option value="all">All</option>
            {Object.keys(moodEmojis).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* TIMELINE LIST */}
      <div className="relative border-l border-zinc-850 ml-4 pl-6 space-y-6">
        {filteredJournals.length === 0 ? (
          <div className="text-center py-10 text-zinc-550 border border-dashed border-zinc-850 rounded-2xl -ml-4 pl-4 pr-4">
            <AlertCircle className="h-8 w-8 text-zinc-650 mx-auto mb-2" />
            <p className="text-sm font-semibold">No journal entries found.</p>
            <p className="text-xs text-zinc-600 mt-0.5">Write a new reflection to save a memory.</p>
          </div>
        ) : (
          filteredJournals.map((entry) => (
            <div key={entry.id} className="relative group">
              
              {/* Timeline dot */}
              <span className="absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full bg-zinc-800 border border-zinc-700 group-hover:border-zinc-550 transition-colors" />

              <div className="p-4 bg-zinc-900/35 border border-zinc-850 rounded-xl space-y-3 relative">
                
                {/* Header info */}
                <div className="flex justify-between items-start gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(entry.created_at).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {new Date(entry.created_at).toLocaleTimeString(undefined, {
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {/* Mood Tag */}
                  {entry.mood && (
                    <div className="flex items-center gap-1 bg-zinc-950 border border-zinc-850 px-2 py-0.5 rounded-full text-xs font-medium text-zinc-400 flex-shrink-0">
                      <span>{moodEmojis[entry.mood]}</span>
                      <span className="text-[10px] capitalize hidden sm:inline">{entry.mood}</span>
                    </div>
                  )}
                </div>

                {/* Entry content */}
                <p className="text-sm text-zinc-300 leading-relaxed font-sans whitespace-pre-wrap">
                  {entry.content}
                </p>

                {/* Delete button (hover) */}
                <div className="absolute right-3 bottom-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDeleteEntry(entry.id)}
                    className="p-1 text-zinc-550 hover:text-red-400 transition-colors"
                    title="Delete Entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
};
