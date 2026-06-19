import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Sparkles, Mail, ArrowRight, Lock } from 'lucide-react';

export const Auth: React.FC = () => {
  const { signIn, signUp, resetPassword, isDemo } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isReset, setIsReset] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    if (!email) {
      setError('Email is required');
      setLoading(false);
      return;
    }

    if (isReset) {
      const { error: resetErr, message: resetMsg } = await resetPassword(email);
      if (resetErr) {
        setError(resetErr.message);
      } else {
        setMessage(resetMsg || 'Password reset email sent successfully.');
      }
      setLoading(false);
      return;
    }

    if (!password) {
      setError('Password is required');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (isSignUp) {
      const { error: signUpErr } = await signUp(email, password);
      if (signUpErr) {
        setError(signUpErr.message);
      } else {
        setMessage(
          isDemo 
            ? 'Account created successfully in Demo Mode!' 
            : 'Check your email to confirm your account!'
        );
      }
    } else {
      const { error: signInErr } = await signIn(email, password);
      if (signInErr) {
        setError(signInErr.message);
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-[#09090b]">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-zinc-800/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-zinc-900/20 rounded-full blur-[80px] pointer-events-none" />

      <div className="w-full max-w-md glass-panel p-8 rounded-2xl relative z-10 border border-zinc-800/60 shadow-2xl">
        
        {/* App Title Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-zinc-900 border border-zinc-850 rounded-xl mb-4 text-zinc-300">
            <Sparkles className="h-6 w-6 text-zinc-100" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white font-sans">LifeOS</h1>
          <p className="text-zinc-400 text-sm mt-1">Your minimal personal operating system</p>
        </div>

        {/* Demo Indicator */}
        {isDemo && (
          <div className="mb-6 p-3 bg-zinc-950/60 border border-zinc-850 rounded-lg flex items-start gap-3">
            <Shield className="h-4 w-4 text-zinc-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-zinc-300">Running in Demo Mode</p>
              <p className="text-[10px] text-zinc-500 mt-0.5">
                Local storage is active. Use any email & password to simulate authentication.
              </p>
            </div>
          </div>
        )}

        {/* Action messages */}
        {error && (
          <div className="mb-4 p-3 bg-red-950/30 border border-red-900/50 rounded-lg text-xs text-red-400 font-medium">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-300 font-medium">
            {message}
          </div>
        )}

        <form onSubmit={handleAuthSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1.5" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field pl-10"
                disabled={loading}
              />
            </div>
          </div>

          {!isReset && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider" htmlFor="password">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setIsReset(true)}
                  className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors font-medium"
                  disabled={loading}
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                <input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10"
                  disabled={loading}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full btn-primary py-2.5 mt-2 flex items-center justify-center gap-2 group"
            disabled={loading}
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-zinc-900 border-t-transparent rounded-full animate-spin" />
            ) : isReset ? (
              <>
                Send Reset Link
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            ) : isSignUp ? (
              <>
                Create Account
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            ) : (
              <>
                Sign In
                <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Toggle between states */}
        <div className="mt-6 text-center text-xs text-zinc-500">
          {isReset ? (
            <button
              onClick={() => {
                setIsReset(false);
                setError(null);
                setMessage(null);
              }}
              className="text-zinc-400 hover:text-zinc-200 transition-colors font-semibold"
              disabled={loading}
            >
              Back to Sign In
            </button>
          ) : isSignUp ? (
            <p>
              Already have an account?{' '}
              <button
                onClick={() => {
                  setIsSignUp(false);
                  setError(null);
                  setMessage(null);
                }}
                className="text-zinc-300 hover:text-white transition-colors font-semibold ml-1"
                disabled={loading}
              >
                Sign In
              </button>
            </p>
          ) : (
            <p>
              Don't have an account?{' '}
              <button
                onClick={() => {
                  setIsSignUp(true);
                  setError(null);
                  setMessage(null);
                }}
                className="text-zinc-300 hover:text-white transition-colors font-semibold ml-1"
                disabled={loading}
              >
                Sign Up
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
