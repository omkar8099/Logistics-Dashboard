import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Smartphone, ChevronRight, ArrowLeft, RotateCw, AlertCircle, Users as UsersIcon, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { companiesStore, formatMobile, usersStore } from '../data/companies';
import { ROLE_LABEL } from '../types';
import { landingRoute } from '../utils/scope';
import { distributors } from '../data/mockData';

type Step = 'phone' | 'otp';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [step, setStep] = useState<Step>('phone');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [showAccounts, setShowAccounts] = useState(false);
  const [bgOk, setBgOk] = useState(false);

  const otpRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const img = new Image();
    img.src = '/login-bg.jpg';
    img.onload = () => setBgOk(true);
    img.onerror = () => setBgOk(false);
  }, []);

  const matchedUser = useMemo(
    () => usersStore.find((u) => u.mobile === mobile.replace(/\D/g, '')),
    [mobile]
  );

  function handleSendOtp(e?: React.FormEvent) {
    e?.preventDefault();
    const cleaned = mobile.replace(/\D/g, '');
    if (cleaned.length !== 10) { setError('Enter a valid 10-digit mobile number'); return; }
    if (!matchedUser) { setError('No account found for this number. See Demo accounts below.'); return; }
    setError('');
    setStep('otp');
    setTimeout(() => otpRef.current?.focus(), 50);
  }

  function handleVerify(e?: React.FormEvent) {
    e?.preventDefault();
    const cleaned = otp.replace(/\D/g, '');
    if (cleaned.length < 4) { setError('Enter the 4–6 digit OTP'); return; }
    if (!matchedUser) { setError('Session expired'); setStep('phone'); return; }
    login(matchedUser);
    nav(landingRoute(matchedUser.role, matchedUser));
  }

  function pickAccount(m: string) {
    setMobile(m); setError(''); setOtp(''); setStep('phone');
  }
  function back() { setStep('phone'); setError(''); setOtp(''); }

  const distName = (id?: string) => id ? (distributors.find((d) => d.id === id)?.code ?? '—') : '—';
  const compName = (id?: string) => companiesStore.find((c) => c.id === id)?.code ?? '—';

  return (
    <div
      className="min-h-screen w-full bg-no-repeat bg-cover relative"
      style={{
        backgroundImage: bgOk ? `url('/login-bg.jpg')` : 'linear-gradient(135deg, #f1f5f9 0%, #dbeafe 50%, #f1f5f9 100%)',
        backgroundPosition: 'center top',   // anchor to TOP so Qwipo branding never gets cropped
        backgroundColor: '#dbeafe',          // matches image's sky tone — fills any letterbox
      }}
    >
      {/* No overlay — image stays fully visible */}
      <div className="min-h-screen w-full">
        <div className="min-h-screen flex items-center justify-center lg:justify-end p-4 lg:p-10">
          <div className="w-full max-w-md space-y-4">

          <div className="inline-flex items-center gap-3 bg-white rounded-xl shadow-card border border-slate-200 px-3 py-2 self-start">
            <div className="w-10 h-10 rounded-lg bg-brand-700 text-white flex items-center justify-center font-bold">Q</div>
            <div>
              <div className="font-bold text-slate-900 text-sm leading-tight">Qwipo Logistics</div>
              <div className="text-[11px] text-slate-500">Logistics Intelligence Platform</div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 shadow-pop bg-white p-7 space-y-5">
            {step === 'phone' && (
              <form onSubmit={handleSendOtp} className="space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Sign in</h2>
                  <p className="text-sm text-slate-500 mt-0.5">Enter your registered mobile number to receive an OTP</p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-2 block">Mobile number</label>
                  <div className="flex gap-2 items-stretch">
                    <span className="px-3 flex items-center text-sm font-semibold text-slate-700 bg-slate-100 rounded-lg border border-slate-200">+91</span>
                    <div className="relative flex-1">
                      <Smartphone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel" inputMode="numeric" autoFocus required maxLength={11}
                        value={mobile}
                        onChange={(e) => { setMobile(e.target.value.replace(/\D/g, '').slice(0, 10)); setError(''); }}
                        placeholder="98765 00001"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500"
                      />
                    </div>
                  </div>
                  {matchedUser && (
                    <div className="mt-2 text-xs text-success-600">
                      ✓ Account found — {matchedUser.name} · {ROLE_LABEL[matchedUser.role]}
                    </div>
                  )}
                </div>

                {error && (
                  <div className="bg-danger-500/10 border border-danger-500/30 rounded-lg px-3 py-2 text-sm text-danger-600 flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" /> {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-brand-800 hover:bg-brand-900 text-white font-semibold py-2.5 rounded-lg shadow-card hover:shadow-card-hover inline-flex items-center justify-center gap-2"
                >
                  Send OTP <ChevronRight size={16} />
                </button>
              </form>
            )}

            {step === 'otp' && matchedUser && (
              <form onSubmit={handleVerify} className="space-y-5">
                <button type="button" onClick={back} className="text-xs text-slate-500 hover:text-slate-900 inline-flex items-center gap-1">
                  <ArrowLeft size={12} /> Use a different number
                </button>

                <div>
                  <h2 className="text-xl font-bold text-slate-900">Enter OTP</h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Sent to <span className="font-semibold text-slate-700">+91 {formatMobile(matchedUser.mobile)}</span>
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-2 block">6-digit OTP</label>
                  <input
                    ref={otpRef}
                    type="text" inputMode="numeric" required maxLength={6}
                    value={otp}
                    onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
                    placeholder="••••••"
                    className="w-full text-center tracking-[0.6em] text-2xl font-bold py-3 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500"
                  />
                  <div className="text-[11px] text-slate-400 mt-2 flex items-center justify-between">
                    <span>Prototype: any 4–6 digits will sign you in.</span>
                    <button type="button" onClick={() => setOtp('')} className="text-brand-700 hover:text-brand-900 inline-flex items-center gap-1">
                      <RotateCw size={11} /> Resend
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="bg-danger-500/10 border border-danger-500/30 rounded-lg px-3 py-2 text-sm text-danger-600 flex items-start gap-2">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" /> {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-brand-800 hover:bg-brand-900 text-white font-semibold py-2.5 rounded-lg shadow-card hover:shadow-card-hover inline-flex items-center justify-center gap-2"
                >
                  Verify & Sign in <ChevronRight size={16} />
                </button>
              </form>
            )}
          </div>

          {/* Demo accounts */}
          <div className="rounded-2xl border border-slate-200 shadow-pop bg-white overflow-hidden">
            <button
              onClick={() => setShowAccounts((s) => !s)}
              className="w-full flex items-center justify-between px-5 py-3 hover:bg-slate-50"
            >
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
                <UsersIcon size={16} className="text-brand-700" /> Demo accounts <span className="text-xs font-normal text-slate-500">({usersStore.length})</span>
              </span>
              {showAccounts ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
            </button>
            {showAccounts && (
              <div className="border-t border-slate-100 max-h-72 overflow-y-auto">
                <div className="px-5 py-2 text-[11px] text-slate-500 bg-slate-50 border-b border-slate-100">
                  Click any number to auto-fill it.
                </div>
                <ul className="divide-y divide-slate-100">
                  {usersStore.map((u) => {
                    const scope = u.role === 'super_admin' ? 'All companies'
                      : u.role === 'distributor_admin' ? `${compName(u.companyId)} — all distributors`
                      : u.role === 'itc_employee' ? `${compName(u.companyId)} — ${(u.assignedDistributorIds ?? []).length} distributors`
                      : `${distName(u.distributorId)} only`;
                    const isMatch = u.mobile === mobile.replace(/\D/g, '');
                    return (
                      <li
                        key={u.id}
                        onClick={() => pickAccount(u.mobile)}
                        className={`px-5 py-3 cursor-pointer hover:bg-brand-50/60 transition-colors ${isMatch ? 'bg-brand-50' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-slate-900 truncate">{u.name}</div>
                            <div className="text-[11px] text-slate-500 truncate">{ROLE_LABEL[u.role]} · {scope}</div>
                          </div>
                          <div className="font-mono text-sm font-semibold text-brand-800 shrink-0">+91 {formatMobile(u.mobile)}</div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
