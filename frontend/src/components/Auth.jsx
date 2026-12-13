import { useState } from 'react';
import { call } from '../api';
import { inp, btn } from '../ui';

/** Login / register screen. */
export default function Auth({ onAuth }) {
  const [mode, setMode] = useState('login'), [f, setF] = useState({ name: '', email: '', password: '' }), [err, setErr] = useState('');
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const submit = async e => {
    e.preventDefault(); setErr('');
    try {
      if (mode === 'register') await call('/auth/register', { method: 'POST', body: f });
      onAuth(await call('/auth/login', { method: 'POST', body: f }));
    } catch (x) { setErr(x.message); }
  };
  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-4">
      <form onSubmit={submit} className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-sm space-y-4">
        <h1 className="text-3xl font-bold text-indigo-700">🎟️ TicketNest</h1>
        <p className="text-slate-500 text-sm">{mode === 'login' ? 'Welcome back!' : 'Create your account'}</p>
        {mode === 'register' && <input className={inp} placeholder="Name" value={f.name} onChange={set('name')} required />}
        <input className={inp} type="email" placeholder="Email" value={f.email} onChange={set('email')} required />
        <input className={inp} type="password" placeholder="Password (6+ chars)" value={f.password} onChange={set('password')} required />
        {err && <p className="text-red-600 text-sm">{err}</p>}
        <button className={btn + ' w-full'}>{mode === 'login' ? 'Log in' : 'Register'}</button>
        <button type="button" className="text-sm text-indigo-600 w-full" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
          {mode === 'login' ? 'New here? Register' : 'Have an account? Log in'}</button>
      </form>
    </div>
  );
}

