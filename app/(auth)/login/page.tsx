'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { ApiError } from '@/lib/api';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import GlassPanel from '@/components/ui/GlassPanel';
import GlassButton from '@/components/ui/GlassButton';

const inputClass = 'w-full bg-black/20 hover:bg-black/40 border border-white/[0.05] hover:border-slate-500/30 rounded-2xl px-5 py-3.5 text-sm text-white/90 placeholder:text-white/20 focus:outline-none focus:border-slate-400/50 focus:bg-white/[0.02] transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)]';
const labelClass = 'text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] block mb-2 pl-1';

export default function LoginPage() {
    const { login } = useAuth();
    const router = useRouter();
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPw, setShowPw] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const set = (k: keyof typeof form) =>
        (e: React.ChangeEvent<HTMLInputElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(form.email, form.password);
            router.push('/');
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <GlassPanel glowColor="bg-slate-500/10" className="p-8 md:p-10">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white tracking-tight">Sign in</h1>
                <p className="text-sm text-white/40 mt-1">
                    Don&apos;t have an account?{' '}
                    <Link href="/register" className="text-white font-medium underline underline-offset-2 hover:text-slate-300 transition-colors">
                        Register
                    </Link>
                </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                    <div className="px-5 py-3 rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300 text-xs">
                        {error}
                    </div>
                )}

                <div>
                    <label className={labelClass}>Email</label>
                    <input type="email" value={form.email} onChange={set('email')} required autoComplete="email" placeholder="you@example.com" className={inputClass} />
                </div>

                <div>
                    <label className={labelClass}>Password</label>
                    <div className="relative group">
                        <input
                            type={showPw ? 'text' : 'password'}
                            value={form.password}
                            onChange={set('password')}
                            required
                            autoComplete="current-password"
                            placeholder="••••••••"
                            className={`${inputClass} pr-12`}
                        />
                        <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>
                </div>

                <GlassButton type="submit" primary disabled={loading} className="w-full mt-2">
                    {loading && <Loader2 size={14} className="animate-spin" />}
                    {loading ? 'Signing in…' : 'Sign in'}
                </GlassButton>
            </form>
        </GlassPanel>
    );
}
