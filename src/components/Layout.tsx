import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  CheckSquare,
  Target,
  BookOpen,
  BookMarked,
  LogOut,
  Sparkles,
  Cloud,
  Database,
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab }) => {
  const { user, signOut, isDemo } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'Tasks', icon: CheckSquare },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'learning', label: 'Learning', icon: BookOpen },
    { id: 'journal', label: 'Journal', icon: BookMarked },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#09090b]">
      
      {/* 1. DESKTOP SIDEBAR */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-zinc-800/80 bg-zinc-950/80 backdrop-blur-md z-20">
        
        {/* Header / Logo */}
        <div className="h-16 flex items-center px-6 border-b border-zinc-800/60 justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-zinc-100 animate-pulse" />
            <span className="font-semibold tracking-tight text-white text-lg font-sans">LifeOS</span>
          </div>
          
          {/* Connection Status Badge */}
          <div className="flex items-center" title={isDemo ? 'Local Storage Mode' : 'Cloud Connected'}>
            {isDemo ? (
              <Database className="h-3.5 w-3.5 text-zinc-500" />
            ) : (
              <Cloud className="h-3.5 w-3.5 text-zinc-400" />
            )}
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-zinc-100 text-zinc-950 shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60'
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? 'stroke-[2.5]' : ''}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-zinc-800/60 bg-zinc-950/40">
          <div className="flex items-center gap-3 px-2 py-1.5 mb-3">
            <div className="h-8 w-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 text-sm font-semibold flex-shrink-0">
              {user?.email ? user.email[0].toUpperCase() : 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-zinc-200 truncate">{user?.email}</p>
              <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                {isDemo ? 'Demo Workspace' : 'Active Account'}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut()}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-400 hover:text-red-400 hover:bg-red-950/20 border border-zinc-850 hover:border-red-900/30 transition-all duration-200"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. MAIN CONTENT WRAPPER */}
      <div className="flex-1 flex flex-col md:pl-64 min-h-screen">
        
        {/* Top Navigation / Mobile Header */}
        <header className="h-16 border-b border-zinc-800/80 bg-zinc-950/40 backdrop-blur-md flex items-center justify-between px-6 sticky top-0 z-10">
          <div className="flex items-center gap-2 md:hidden">
            <Sparkles className="h-5 w-5 text-zinc-100" />
            <span className="font-semibold tracking-tight text-white text-lg">LifeOS</span>
          </div>
          
          <div className="hidden md:block">
            <h2 className="text-sm font-semibold text-zinc-300 capitalize">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Status indicators */}
            <div className="text-[11px] font-medium text-zinc-500 hidden sm:flex items-center gap-1.5 bg-zinc-900/60 border border-zinc-850 px-2 py-1 rounded-md">
              <span className={`h-1.5 w-1.5 rounded-full ${isDemo ? 'bg-amber-500' : 'bg-emerald-500'}`} />
              {isDemo ? 'Demo Mode' : 'Cloud Storage'}
            </div>
            
            {/* User profile dropdown trigger/avatar (Mobile logout helper) */}
            <button
              onClick={() => signOut()}
              className="md:hidden flex items-center justify-center p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-900 transition-colors"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Viewport content */}
        <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto pb-24 md:pb-8">
          {children}
        </main>
      </div>

      {/* 3. MOBILE BOTTOM NAV */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 border-t border-zinc-850 bg-zinc-950/90 backdrop-blur-lg z-20 flex items-center justify-around py-2.5 px-4 shadow-xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-colors ${
                isActive ? 'text-zinc-100' : 'text-zinc-500'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[9px] font-semibold tracking-wide uppercase">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
