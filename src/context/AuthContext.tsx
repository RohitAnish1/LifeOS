import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isDemoMode } from '../lib/supabaseClient';
// Custom lightweight user type that matches what we need
export interface AppUser {
  id: string;
  email: string;
}

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  isDemo: boolean;
  signUp: (email: string, password: string) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<{ error: Error | null }>;
  resetPassword: (email: string) => Promise<{ error: Error | null; message?: string }>;
  signInWithGoogle: () => Promise<{ error: Error | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      // Check for demo user in local storage
      const savedUser = localStorage.getItem('lifeos_demo_user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        // Automatically sign in a default demo user so they don't even have to log in on first load,
        // but they can still sign out and test login.
        const defaultUser: AppUser = {
          id: 'demo-user-12345',
          email: 'demo@lifeos.app',
        };
        localStorage.setItem('lifeos_demo_user', JSON.stringify(defaultUser));
        setUser(defaultUser);
      }
      setLoading(false);
    } else {
      // Supabase mode
      // Get initial session
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
        }
        setLoading(false);
      });

      // Listen to auth state changes
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({ id: session.user.id, email: session.user.email || '' });
        } else {
          setUser(null);
        }
        setLoading(false);
      });

      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  const signUp = async (email: string, password: string) => {
    if (isDemoMode) {
      const newUser: AppUser = {
        id: `demo-user-${Math.random().toString(36).substr(2, 9)}`,
        email,
      };
      localStorage.setItem('lifeos_demo_user', JSON.stringify(newUser));
      setUser(newUser);
      return { error: null };
    }

    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    if (isDemoMode) {
      const demoUser: AppUser = {
        id: 'demo-user-12345',
        email,
      };
      localStorage.setItem('lifeos_demo_user', JSON.stringify(demoUser));
      setUser(demoUser);
      return { error: null };
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signOut = async () => {
    if (isDemoMode) {
      localStorage.removeItem('lifeos_demo_user');
      setUser(null);
      return { error: null };
    }

    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const resetPassword = async (email: string) => {
    if (isDemoMode) {
      return {
        error: null,
        message: 'Demo Mode: A simulated password reset link has been sent to ' + email,
      };
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });
      if (error) throw error;
      return { error: null, message: 'Password reset email sent. Please check your inbox.' };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signInWithGoogle = async () => {
    if (isDemoMode) {
      const demoUser: AppUser = {
        id: 'demo-google-user-12345',
        email: 'google-demo@lifeos.app',
      };
      localStorage.setItem('lifeos_demo_user', JSON.stringify(demoUser));
      setUser(demoUser);
      return { error: null };
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) throw error;
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemo: isDemoMode,
        signUp,
        signIn,
        signOut,
        resetPassword,
        signInWithGoogle,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
