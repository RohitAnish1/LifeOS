-- LifeOS Supabase Database Schema
-- Run this in the SQL Editor of your Supabase project.

-- 1. TASKS TABLE
CREATE TABLE IF NOT EXISTS public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    completed BOOLEAN NOT NULL DEFAULT false,
    due_date DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS for Tasks
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create their own tasks"
    ON public.tasks FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own tasks"
    ON public.tasks FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own tasks"
    ON public.tasks FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own tasks"
    ON public.tasks FOR DELETE
    USING (auth.uid() = user_id);


-- 2. GOALS TABLE
CREATE TABLE IF NOT EXISTS public.goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    progress INTEGER NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
    target_date DATE,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('not_started', 'in_progress', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS for Goals
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create their own goals"
    ON public.goals FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own goals"
    ON public.goals FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own goals"
    ON public.goals FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own goals"
    ON public.goals FOR DELETE
    USING (auth.uid() = user_id);


-- 3. LEARNING TABLE
CREATE TABLE IF NOT EXISTS public.learning (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    topic TEXT NOT NULL,
    minutes_spent INTEGER NOT NULL CHECK (minutes_spent > 0),
    resource TEXT,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS for Learning
ALTER TABLE public.learning ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create their own learning entries"
    ON public.learning FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own learning entries"
    ON public.learning FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own learning entries"
    ON public.learning FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own learning entries"
    ON public.learning FOR DELETE
    USING (auth.uid() = user_id);


-- 4. JOURNAL TABLE
CREATE TABLE IF NOT EXISTS public.journal (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    mood TEXT CHECK (mood IN ('happy', 'neutral', 'sad', 'focused', 'tired', 'excited', 'anxious')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS for Journal
ALTER TABLE public.journal ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create their own journal entries"
    ON public.journal FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own journal entries"
    ON public.journal FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own journal entries"
    ON public.journal FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own journal entries"
    ON public.journal FOR DELETE
    USING (auth.uid() = user_id);
