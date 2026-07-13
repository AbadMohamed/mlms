import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Loader2, Pickaxe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const { login } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      push('success', 'Umeingia kwa mafanikio. Karibu tena!');
      navigate('/');
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-[var(--color-bg)]">
      {/* Branding side */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-primary-dark)] text-white flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 20%, white 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        <div className="relative z-10 flex items-center gap-2">
          <div className="w-10 h-10 rounded-[10px] bg-white/15 flex items-center justify-center"><Pickaxe size={20} /></div>
          <span className="font-semibold text-lg">MLMS</span>
        </div>
        <div className="relative z-10 max-w-md">
          <h1 className="text-3xl font-bold leading-tight mb-3">Mine Laboratory Management System</h1>
          <p className="text-white/80">
            Simamia sampuli za uchimbaji madini kutoka field mpaka ripoti — chain of custody, uchambuzi wa maabara, quality control na maamuzi ya uwekezaji, yote sehemu moja.
          </p>
        </div>
        <p className="relative z-10 text-xs text-white/60">Government Chemist Laboratory Authority (GCLA) — Lake Zone</p>
      </div>

      {/* Form side */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="lg:hidden flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-[10px] bg-[var(--color-primary)] flex items-center justify-center text-white"><Pickaxe size={20} /></div>
            <span className="font-semibold text-lg">MLMS</span>
          </div>

          <div className="bg-white dark:bg-[var(--color-card-dark)] rounded-[14px] shadow-[0_10px_30px_rgba(0,0,0,0.1)] p-8">
            <h2 className="text-xl font-bold text-[var(--color-text)] dark:text-white mb-1">Karibu tena</h2>
            <p className="text-sm text-[var(--color-text-secondary)] mb-6">Ingia kuendelea na kazi zako za maabara</p>

            <form onSubmit={handleSubmit}>
              <label className="block mb-4">
                <span className="block text-sm font-medium text-[var(--color-text)] dark:text-slate-200 mb-1.5">Email</span>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gcla.go.tz"
                    className="w-full pl-9 pr-3 py-2.5 rounded-[8px] border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all"
                  />
                </div>
              </label>

              <label className="block mb-2">
                <span className="block text-sm font-medium text-[var(--color-text)] dark:text-slate-200 mb-1.5">Password</span>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'} required value={password} onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-9 py-2.5 rounded-[8px] border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/40 focus:border-[var(--color-primary)] transition-all"
                  />
                  <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              {error && <p className="text-xs text-[var(--color-danger)] mb-3">{error}</p>}

              <div className="flex items-center justify-between mb-5 text-sm">
                <label className="flex items-center gap-2 text-[var(--color-text-secondary)]">
                  <input type="checkbox" className="rounded border-slate-300" /> Remember me
                </label>
                <a href="#" className="text-[var(--color-primary)] font-medium">Forgot password?</a>
              </div>

              <button
                type="submit" disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white py-2.5 rounded-[8px] text-sm font-semibold transition-all disabled:opacity-60"
              >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {loading ? 'Inaingia...' : 'Login'}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-[var(--color-text-secondary)] mt-6">
            Demo: admin@gcla.go.tz / ChangeMe123!
          </p>
        </div>
      </div>
    </div>
  );
}
