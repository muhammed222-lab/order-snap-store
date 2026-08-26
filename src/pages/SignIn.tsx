import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, User, MapPin, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

type Mode = 'login' | 'register' | 'reset';

const SignIn = () => {
  const navigate = useNavigate();
  const { user, login, register, resetPassword } = useAuth();

  const [mode,     setMode]    = useState<Mode>('login');
  const [name,     setName]    = useState('');
  const [email,    setEmail]   = useState('');
  const [address,  setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [showPw,   setShowPw]  = useState(false);
  const [loading,  setLoading] = useState(false);
  const [error,    setError]   = useState('');
  const [success,  setSuccess] = useState('');

  if (user) { navigate('/', { replace: true }); return null; }

  const clearMessages = () => { setError(''); setSuccess(''); };

  const parseError = (code: string) => {
    if (code.includes('email-already-in-use'))  return 'This email is already registered. Sign in instead.';
    if (code.includes('user-not-found'))         return 'No account found with this email.';
    if (code.includes('wrong-password') || code.includes('invalid-credential')) return 'Incorrect password.';
    if (code.includes('weak-password'))          return 'Password must be at least 6 characters.';
    if (code.includes('invalid-email'))          return 'Enter a valid email address.';
    if (code.includes('too-many-requests'))      return 'Too many attempts. Try again later.';
    return 'Something went wrong. Please try again.';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    setLoading(true);
    try {
      if (mode === 'reset') {
        await resetPassword(email);
        setSuccess('Password reset email sent. Check your inbox.');
        setMode('login');
      } else if (mode === 'register') {
        if (!name.trim()) { setError('Enter your full name.'); return; }
        await register(name.trim(), email.trim(), password, address.trim());
        navigate('/', { replace: true });
      } else {
        await login(email.trim(), password);
        navigate('/', { replace: true });
      }
    } catch (err: any) {
      setError(parseError(err?.code || ''));
    } finally {
      setLoading(false);
    }
  };

  const inputCls = (icon = true) =>
    `w-full h-11 ${icon ? 'pl-9' : 'px-3'} pr-4 rounded-xl border border-gray-200 text-sm text-gray-900
     bg-white placeholder:text-gray-400
     focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all`;

  const titles: Record<Mode, { h: string; sub: string }> = {
    login:    { h: 'Sign in',           sub: 'Welcome back to Shoroye\'s Store' },
    register: { h: 'Create account',    sub: 'Join Shoroye\'s Store' },
    reset:    { h: 'Reset password',    sub: 'We\'ll send a reset link to your email' },
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top bar */}
      <header className="h-14 border-b border-gray-100 flex items-center px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to store
        </Link>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">

          {/* Logo */}
          <div className="flex justify-center mb-8">
            <img src="/image.png" alt="Marketing for a Minimart Store" className="h-14 object-contain" />
          </div>

          {/* Card */}
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-6">
            <h1 className="text-lg font-semibold text-gray-900">{titles[mode].h}</h1>
            <p className="text-sm text-gray-500 mt-0.5 mb-5">{titles[mode].sub}</p>

            <form onSubmit={handleSubmit} className="space-y-3">

              {/* Name — register only */}
              {mode === 'register' && (
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Full name"
                    className={inputCls()}
                    required
                  />
                </div>
              )}

              {/* Email */}
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Email address"
                  className={inputCls()}
                  required
                />
              </div>

              {/* Address — register only */}
              {mode === 'register' && (
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type="text"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="Delivery address"
                    className={inputCls()}
                  />
                </div>
              )}

              {/* Password */}
              {mode !== 'reset' && (
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Password"
                    className={`${inputCls()} pr-10`}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              )}

              {/* Error / Success */}
              {error   && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
              {success && <p className="text-xs text-green-700 bg-green-50 rounded-lg px-3 py-2">{success}</p>}

              {/* Forgot password link */}
              {mode === 'login' && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => { setMode('reset'); clearMessages(); }}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium
                           flex items-center justify-center gap-2 transition-colors disabled:opacity-60 mt-1"
              >
                {loading && <span className="spinner" />}
                {mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Send reset link'}
              </button>
            </form>
          </div>

          {/* Toggle mode */}
          <p className="text-center text-sm text-gray-500 mt-4">
            {mode === 'login' ? (
              <>No account?{' '}
                <button onClick={() => { setMode('register'); clearMessages(); }} className="text-blue-600 font-medium hover:underline">
                  Create one
                </button>
              </>
            ) : (
              <>Already have an account?{' '}
                <button onClick={() => { setMode('login'); clearMessages(); }} className="text-blue-600 font-medium hover:underline">
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SignIn;
