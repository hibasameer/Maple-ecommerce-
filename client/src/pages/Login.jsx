import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const dest = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await login(email, password);
      navigate(dest, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const fillDemo = (role) => {
    setEmail(role === 'admin' ? 'admin@shop.test' : 'user@shop.test');
    setPassword(role === 'admin' ? 'admin123' : 'user123');
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="card p-8 space-y-5">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Welcome back</h1>
          <p className="text-slate-400 text-sm">Sign in to continue</p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input className="field" type="email" placeholder="Email" required value={email}
            onChange={(e) => setEmail(e.target.value)} />
          <input className="field" type="password" placeholder="Password" required value={password}
            onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="text-sm text-red-500 bg-red-50 rounded-xl p-3">{error}</p>}
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="text-center text-sm text-slate-400">
          No account?{' '}
          <Link to="/register" className="text-indigo-600 font-semibold">
            Create one
          </Link>
        </div>

        <div className="border-t border-slate-100 pt-4 space-y-2">
          <p className="text-xs text-center text-slate-400">Quick demo logins</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => fillDemo('user')} className="btn btn-ghost flex-1 text-sm !py-2">
              User
            </button>
            <button type="button" onClick={() => fillDemo('admin')} className="btn btn-ghost flex-1 text-sm !py-2">
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
