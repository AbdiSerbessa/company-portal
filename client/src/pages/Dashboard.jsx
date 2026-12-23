// src/pages/Dashboard.jsx
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <main className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Signed in as <strong className="text-slate-900">{user?.email}</strong>{' '}
        <span className="ml-1 rounded bg-slate-200 px-2 py-0.5 text-xs font-medium uppercase text-slate-800">
          {user?.role}
        </span>
      </p>
    </main>
  );
}