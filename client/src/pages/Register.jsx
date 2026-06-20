import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await register(form.name, form.email, form.password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="card p-8 space-y-5">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">Create your account</h1>
          <p className="text-slate-400 text-sm">It only takes a moment</p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          <input className="field" placeholder="Full name" required value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="field" type="email" placeholder="Email" required value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <input className="field" type="password" placeholder="Password (min 6 chars)" required minLength={6}
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {error && <p className="text-sm text-red-500 bg-red-50 rounded-xl p-3">{error}</p>}
          <button className="btn btn-primary w-full" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="text-center text-sm text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 font-semibold">
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
