import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Phone, ArrowLeft, ArrowRight, User, RotateCcw } from 'lucide-react';
import { type ConfirmationResult } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';

type Step = 'phone' | 'otp' | 'name';

const SignIn = () => {
  const navigate = useNavigate();
  const { sendOtp, confirmOtp, user } = useAuth();

  const [step, setStep]             = useState<Step>('phone');
  const [phone, setPhone]           = useState('');
  const [otp, setOtp]               = useState(['', '', '', '', '', '']);
  const [name, setName]             = useState('');
  const [confirmation, setConfirmation] = useState<ConfirmationResult | null>(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const otpRefs                     = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect if already logged in
  if (user) {
    navigate('/');
    return null;
  }

  const handleSendOtp = async () => {
    const cleaned = phone.trim();
    if (!cleaned || cleaned.length < 10) {
      setError('Enter a valid phone number with country code e.g. +2348012345678');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const conf = await sendOtp(cleaned, 'recaptcha-container');
      setConfirmation(conf);
      setStep('otp');
    } catch (e: any) {
      setError(e.message || 'Failed to send OTP. Check the number and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (i: number, val: string) => {
    if (!/^\d?$/.test(val)) return;
    const next = [...otp];
    next[i] = val;
    setOtp(next);
    if (val && i < 5) otpRefs.current[i + 1]?.focus();
    if (!val && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const handleVerifyOtp = async () => {
    const code = otp.join('');
    if (code.length < 6) { setError('Enter the 6-digit code'); return; }
    if (!confirmation) return;
    setError('');
    setLoading(true);
    try {
      // We'll ask for name next
      await confirmation.confirm(code); // just verify. name step follows
      setStep('name');
    } catch (e: any) {
      setError('Invalid code. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveName = async () => {
    if (!name.trim()) { setError('Enter your name'); return; }
    if (!confirmation) return;
    setError('');
    setLoading(true);
    try {
      // Re-confirm is not needed. user is already signed in at this point
      // Just save the name profile and persist
      const { auth } = await import('../lib/firebase');
      const { upsertUser } = await import('../lib/db');
      const fu = auth.currentUser;
      if (fu) {
        localStorage.setItem(`shoroye-profile-${fu.uid}`, JSON.stringify({ name: name.trim() }));
        await upsertUser({ id: fu.uid, name: name.trim(), email: fu.email || '', phone: fu.phoneNumber || '' });
      }
      navigate('/');
    } catch (e: any) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="h-14 border-b border-gray-100 flex items-center px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to store
        </Link>
      </header>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">

          {/* Logo */}
          <div className="flex justify-center mb-8">
            <img src="/image.png" alt="Shoroye's Store" className="h-16 object-contain" />
          </div>

          {/* ── Step: Phone ── */}
          {step === 'phone' && (
            <div className="animate-fadein">
              <h1 className="text-xl font-semibold text-gray-900 mb-1">Sign in</h1>
              <p className="text-sm text-gray-500 mb-6">We'll send a verification code to your phone</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Phone number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendOtp()}
                      placeholder="+234 801 234 5678"
                      className="w-full h-11 pl-9 pr-4 rounded-xl border border-gray-200 text-sm
                                 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                                 transition-all placeholder:text-gray-400"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Include country code e.g. +234 for Nigeria</p>
                </div>

                {error && <p className="text-xs text-red-500">{error}</p>}

                <div id="recaptcha-container" />

                <button
                  onClick={handleSendOtp}
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium
                             flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {loading
                    ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><span>Send code</span><ArrowRight className="w-4 h-4" /></>
                  }
                </button>
              </div>
            </div>
          )}

          {/* ── Step: OTP ── */}
          {step === 'otp' && (
            <div className="animate-fadein">
              <h1 className="text-xl font-semibold text-gray-900 mb-1">Enter code</h1>
              <p className="text-sm text-gray-500 mb-6">
                Sent to <span className="font-medium text-gray-800">{phone}</span>
              </p>

              <div className="flex gap-2 justify-between mb-4">
                {otp.map((digit, i) => (
                  <input
                    key={i}
                    ref={el => otpRefs.current[i] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={e => handleOtpChange(i, e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Backspace' && !otp[i] && i > 0) otpRefs.current[i-1]?.focus();
                    }}
                    className="w-11 h-12 text-center text-lg font-semibold rounded-xl border border-gray-200
                               focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                               transition-all"
                  />
                ))}
              </div>

              {error && <p className="text-xs text-red-500 mb-3">{error}</p>}

              <button
                onClick={handleVerifyOtp}
                disabled={loading}
                className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium
                           flex items-center justify-center gap-2 transition-colors disabled:opacity-50 mb-3"
              >
                {loading
                  ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : 'Verify code'
                }
              </button>

              <button
                onClick={() => { setStep('phone'); setOtp(['','','','','','']); setError(''); }}
                className="w-full h-9 rounded-xl text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-50
                           flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Change number
              </button>
            </div>
          )}

          {/* ── Step: Name ── */}
          {step === 'name' && (
            <div className="animate-fadein">
              <h1 className="text-xl font-semibold text-gray-900 mb-1">What's your name?</h1>
              <p className="text-sm text-gray-500 mb-6">This appears on your orders</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1.5">Full name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                      placeholder="e.g. Amina Shoroye"
                      className="w-full h-11 pl-9 pr-4 rounded-xl border border-gray-200 text-sm
                                 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                                 transition-all placeholder:text-gray-400"
                      autoFocus
                    />
                  </div>
                </div>

                {error && <p className="text-xs text-red-500">{error}</p>}

                <button
                  onClick={handleSaveName}
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium
                             flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
                >
                  {loading
                    ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : 'Continue to store'
                  }
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SignIn;
