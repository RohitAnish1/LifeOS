import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Shield, Sparkles, Mail, ArrowRight, Lock } from 'lucide-react';

export const Auth: React.FC = () => {
  const { signIn, signUp, resetPassword, isDemo, signInWithGoogle } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [isReset, setIsReset] = useState(false);
  
  const handleGoogleSignIn = async () => {
    setError(null);
    setMessage(null);
    setLoading(true);
    const { error: googleErr } = await signInWithGoogle();
    if (googleErr) {
      setError(googleErr.message);
    }
    setLoading(false);
  };
  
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

        {!isReset && (
          <>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-zinc-800"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#09090b] px-2 text-zinc-500 font-semibold tracking-wider">Or continue with</span>
              </div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              type="button"
              className="w-full btn-secondary py-2.5 flex items-center justify-center gap-2 group hover:border-zinc-700 transition-all duration-200"
              disabled={loading}
            >
              <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              <span className="text-zinc-300 group-hover:text-zinc-100 font-medium">Google</span>
            </button>
          </>
        )}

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
