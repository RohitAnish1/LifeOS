import { supabase, isDemoMode } from './supabaseClient';

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: 'low' | 'medium' | 'high';
  completed: boolean;
  due_date: string | null;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  progress: number; // 0-100
  target_date: string | null;
  status: 'not_started' | 'in_progress' | 'completed';
  created_at: string;
}

export interface Learning {
  id: string;
  user_id: string;
  topic: string;
  minutes_spent: number;
  resource: string | null;
  date: string;
  created_at: string;
}

export interface Journal {
  id: string;
  user_id: string;
  content: string;
  mood: 'happy' | 'neutral' | 'sad' | 'focused' | 'tired' | 'excited' | 'anxious' | null;
  created_at: string;
}

// Seed mock data helpers
const getTodayStr = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const getTodayISO = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
};

const MOCK_TASKS = (userId: string): Task[] => [
  {
    id: 'mock-task-1',
    user_id: userId,
    title: 'Design LifeOS Landing Page dashboard card',
    description: 'Use dark modes, glassmorphism, and minimal layouts.',
    priority: 'high',
    completed: false,
    due_date: getTodayStr(0),
    created_at: getTodayISO(0),
  },
  {
    id: 'mock-task-2',
    user_id: userId,
    title: 'Review LifeOS launch criteria',
    description: 'Verify deployment state and test API response speed.',
    priority: 'medium',
    completed: true,
    due_date: getTodayStr(0),
    created_at: getTodayISO(-1),
  },
  {
    id: 'mock-task-3',
    user_id: userId,
    title: 'Water the indoor plants',
    description: 'The snake plant in the study and ivy in the living room.',
    priority: 'low',
    completed: false,
    due_date: getTodayStr(1),
    created_at: getTodayISO(0),
  },
  {
    id: 'mock-task-4',
    user_id: userId,
    title: 'Refactor Auth state context provider',
    description: 'Separate Supabase login and Local Storage logic cleanly.',
    priority: 'high',
    completed: true,
    due_date: getTodayStr(-1),
    created_at: getTodayISO(-2),
  },
  {
    id: 'mock-task-5',
    user_id: userId,
    title: 'Set up database backup script',
    description: 'Ensure automated cron job runs weekly.',
    priority: 'medium',
    completed: false,
    due_date: getTodayStr(3),
    created_at: getTodayISO(-1),
  },
];

const MOCK_GOALS = (userId: string): Goal[] => [
  {
    id: 'mock-goal-1',
    user_id: userId,
    title: 'Launch LifeOS Application',
    progress: 75,
    target_date: getTodayStr(10),
    status: 'in_progress',
    created_at: getTodayISO(-15),
  },
  {
    id: 'mock-goal-2',
    user_id: userId,
    title: 'Read 12 books this year',
    progress: 33,
    target_date: getTodayStr(195),
    status: 'in_progress',
    created_at: getTodayISO(-60),
  },
  {
    id: 'mock-goal-3',
    user_id: userId,
    title: 'Run a Half Marathon',
    progress: 10,
    target_date: getTodayStr(60),
    status: 'not_started',
    created_at: getTodayISO(-5),
  },
];

const MOCK_LEARNING = (userId: string): Learning[] => [
  {
    id: 'mock-learn-1',
    user_id: userId,
    topic: 'React 19 Server Components',
    minutes_spent: 45,
    resource: 'React Docs & Blogs',
    date: getTodayStr(0),
    created_at: getTodayISO(0),
  },
  {
    id: 'mock-learn-2',
    user_id: userId,
    topic: 'Tailwind CSS v4 configuration',
    minutes_spent: 30,
    resource: 'Tailwind Blog post',
    date: getTodayStr(-1),
    created_at: getTodayISO(-1),
  },
  {
    id: 'mock-learn-3',
    user_id: userId,
    topic: 'TypeScript Advanced Types & Mapped Types',
    minutes_spent: 60,
    resource: 'Official TS Handbook',
    date: getTodayStr(-2),
    created_at: getTodayISO(-2),
  },
  {
    id: 'mock-learn-4',
    user_id: userId,
    topic: 'System Design: Scaling Cache Invalidation',
    minutes_spent: 90,
    resource: 'System Design Primer',
    date: getTodayStr(-3),
    created_at: getTodayISO(-3),
  },
];

const MOCK_JOURNAL = (userId: string): Journal[] => [
  {
    id: 'mock-journal-1',
    user_id: userId,
    content: 'Started building the core architecture for LifeOS. The dark mode and glassmorphic cards look incredibly sleek. I want to build a workspace that is as fluid as Linear and clean as Apple.',
    mood: 'focused',
    created_at: getTodayISO(0),
  },
  {
    id: 'mock-journal-2',
    user_id: userId,
    content: 'Completed the database schema and mock service layout today. Feeling a bit tired but overall very satisfied with the progress. It is satisfying when the foundations fall in place.',
    mood: 'tired',
    created_at: getTodayISO(-1),
  },
  {
    id: 'mock-journal-3',
    user_id: userId,
    content: 'Began planning the LifeOS platform today. Sketched ideas on how the components should connect. Excited to make this a personal growth hub that has zero clutter.',
    mood: 'excited',
    created_at: getTodayISO(-2),
  },
];

// Local Storage helper functions
const getLocalData = <T>(key: string, defaultValue: T): T => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : defaultValue;
};

const setLocalData = <T>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const dbService = {
  // TASKS
  async getTasks(userId: string): Promise<Task[]> {
    if (isDemoMode) {
      const allTasks = getLocalData<Task[]>('lifeos_tasks', []);
      const userTasks = allTasks.filter((t) => t.user_id === userId);
      if (userTasks.length === 0 && allTasks.length === 0) {
        // Seed
        const seeded = MOCK_TASKS(userId);
        setLocalData('lifeos_tasks', seeded);
        return seeded;
      }
      return userTasks;
    }

    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createTask(task: Omit<Task, 'id' | 'created_at'>): Promise<Task> {
    if (isDemoMode) {
      const newTask: Task = {
        ...task,
        id: `task-${Math.random().toString(36).substr(2, 9)}`,
        created_at: new Date().toISOString(),
      };
      const allTasks = getLocalData<Task[]>('lifeos_tasks', []);
      allTasks.unshift(newTask);
      setLocalData('lifeos_tasks', allTasks);
      return newTask;
    }

    const { data, error } = await supabase
      .from('tasks')
      .insert([task])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
    if (isDemoMode) {
      const allTasks = getLocalData<Task[]>('lifeos_tasks', []);
      const index = allTasks.findIndex((t) => t.id === taskId);
      if (index === -1) throw new Error('Task not found');
      
      const updatedTask = { ...allTasks[index], ...updates };
      allTasks[index] = updatedTask;
      setLocalData('lifeos_tasks', allTasks);
      return updatedTask;
    }

    const { data, error } = await supabase
      .from('tasks')
      .update(updates)
      .eq('id', taskId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteTask(taskId: string): Promise<void> {
    if (isDemoMode) {
      const allTasks = getLocalData<Task[]>('lifeos_tasks', []);
      const filtered = allTasks.filter((t) => t.id !== taskId);
      setLocalData('lifeos_tasks', filtered);
      return;
    }

    const { error } = await supabase.from('tasks').delete().eq('id', taskId);
    if (error) throw error;
  },

  // GOALS
  async getGoals(userId: string): Promise<Goal[]> {
    if (isDemoMode) {
      const allGoals = getLocalData<Goal[]>('lifeos_goals', []);
      const userGoals = allGoals.filter((g) => g.user_id === userId);
      if (userGoals.length === 0 && allGoals.length === 0) {
        const seeded = MOCK_GOALS(userId);
        setLocalData('lifeos_goals', seeded);
        return seeded;
      }
      return userGoals;
    }

    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createGoal(goal: Omit<Goal, 'id' | 'created_at'>): Promise<Goal> {
    if (isDemoMode) {
      const newGoal: Goal = {
        ...goal,
        id: `goal-${Math.random().toString(36).substr(2, 9)}`,
        created_at: new Date().toISOString(),
      };
      const allGoals = getLocalData<Goal[]>('lifeos_goals', []);
      allGoals.unshift(newGoal);
      setLocalData('lifeos_goals', allGoals);
      return newGoal;
    }

    const { data, error } = await supabase
      .from('goals')
      .insert([goal])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async updateGoal(goalId: string, updates: Partial<Goal>): Promise<Goal> {
    if (isDemoMode) {
      const allGoals = getLocalData<Goal[]>('lifeos_goals', []);
      const index = allGoals.findIndex((g) => g.id === goalId);
      if (index === -1) throw new Error('Goal not found');

      const updatedGoal = { ...allGoals[index], ...updates };
      allGoals[index] = updatedGoal;
      setLocalData('lifeos_goals', allGoals);
      return updatedGoal;
    }

    const { data, error } = await supabase
      .from('goals')
      .update(updates)
      .eq('id', goalId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteGoal(goalId: string): Promise<void> {
    if (isDemoMode) {
      const allGoals = getLocalData<Goal[]>('lifeos_goals', []);
      const filtered = allGoals.filter((g) => g.id !== goalId);
      setLocalData('lifeos_goals', filtered);
      return;
    }

    const { error } = await supabase.from('goals').delete().eq('id', goalId);
    if (error) throw error;
  },

  // LEARNING
  async getLearning(userId: string): Promise<Learning[]> {
    if (isDemoMode) {
      const allLearning = getLocalData<Learning[]>('lifeos_learning', []);
      const userLearning = allLearning.filter((l) => l.user_id === userId);
      if (userLearning.length === 0 && allLearning.length === 0) {
        const seeded = MOCK_LEARNING(userId);
        setLocalData('lifeos_learning', seeded);
        return seeded;
      }
      return userLearning;
    }

    const { data, error } = await supabase
      .from('learning')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createLearning(learning: Omit<Learning, 'id' | 'created_at'>): Promise<Learning> {
    if (isDemoMode) {
      const newLearning: Learning = {
        ...learning,
        id: `learn-${Math.random().toString(36).substr(2, 9)}`,
        created_at: new Date().toISOString(),
      };
      const allLearning = getLocalData<Learning[]>('lifeos_learning', []);
      allLearning.unshift(newLearning);
      setLocalData('lifeos_learning', allLearning);
      return newLearning;
    }

    const { data, error } = await supabase
      .from('learning')
      .insert([learning])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteLearning(learningId: string): Promise<void> {
    if (isDemoMode) {
      const allLearning = getLocalData<Learning[]>('lifeos_learning', []);
      const filtered = allLearning.filter((l) => l.id !== learningId);
      setLocalData('lifeos_learning', filtered);
      return;
    }

    const { error } = await supabase.from('learning').delete().eq('id', learningId);
    if (error) throw error;
  },

  // JOURNAL
  async getJournal(userId: string): Promise<Journal[]> {
    if (isDemoMode) {
      const allJournal = getLocalData<Journal[]>('lifeos_journal', []);
      const userJournal = allJournal.filter((j) => j.user_id === userId);
      if (userJournal.length === 0 && allJournal.length === 0) {
        const seeded = MOCK_JOURNAL(userId);
        setLocalData('lifeos_journal', seeded);
        return seeded;
      }
      return userJournal;
    }

    const { data, error } = await supabase
      .from('journal')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async createJournal(entry: Omit<Journal, 'id' | 'created_at'>): Promise<Journal> {
    if (isDemoMode) {
      const newEntry: Journal = {
        ...entry,
        id: `journal-${Math.random().toString(36).substr(2, 9)}`,
        created_at: new Date().toISOString(),
      };
      const allJournal = getLocalData<Journal[]>('lifeos_journal', []);
      allJournal.unshift(newEntry);
      setLocalData('lifeos_journal', allJournal);
      return newEntry;
    }

    const { data, error } = await supabase
      .from('journal')
      .insert([entry])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteJournal(entryId: string): Promise<void> {
    if (isDemoMode) {
      const allJournal = getLocalData<Journal[]>('lifeos_journal', []);
      const filtered = allJournal.filter((j) => j.id !== entryId);
      setLocalData('lifeos_journal', filtered);
      return;
    }

    const { error } = await supabase.from('journal').delete().eq('id', entryId);
    if (error) throw error;
  },
};
