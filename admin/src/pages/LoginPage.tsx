import React, { useState } from 'react';
import { Droplets, Lock, Mail, AlertCircle, Info } from 'lucide-react';
import { loginAdmin } from '../services/authService';
import { isFirebaseConfigured } from '../services/firebase';

export function LoginPage({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await loginAdmin(email, password);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleDevPreview = async () => {
    setError(null);
    setLoading(true);
    try {
      await loginAdmin('admin@aquapure.in', 'dev-preview');
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open dev preview');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-aqua-50 via-white to-sky-100 p-4">
      <div className="w-full max-w-md rounded-2xl border border-aqua-100 bg-white p-8 shadow-xl shadow-aqua-900/5">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua-600 to-aqua-800 text-white shadow-lg shadow-aqua-600/25">
            <Droplets className="h-8 w-8" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">AquaPure Admin</h1>
          <p className="mt-1 text-sm text-slate-500">
            Sign in to manage products, orders, dealers & service bookings
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <strong>Firebase not configured yet:</strong> Add <code>VITE_FIREBASE_*</code> keys
                to <code>admin/.env</code> for live Firestore auth, or launch the temporary Dev
                Preview below.
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Admin Email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@aquapure.in"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-aqua-600 focus:ring-2 focus:ring-aqua-500/20"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Password</label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-aqua-600 focus:ring-2 focus:ring-aqua-500/20"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-aqua-700 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-aqua-800 disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        {!isFirebaseConfigured && (
          <button
            type="button"
            onClick={handleDevPreview}
            disabled={loading}
            className="mt-3 w-full rounded-xl border border-aqua-200 bg-aqua-50 py-2.5 text-sm font-semibold text-aqua-800 transition hover:bg-aqua-100"
          >
            Open Dev Preview (No Firebase .env yet)
          </button>
        )}
      </div>
    </div>
  );
}
