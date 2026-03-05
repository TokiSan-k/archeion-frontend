'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api, Company, Category } from '@/lib/api';
import { ApiError } from '@/lib/api';
import { Trash2, Plus, Loader2, User, Building2, LayoutGrid } from 'lucide-react';
import GlassPanel from '@/components/ui/GlassPanel';

export default function ProfilePage() {
    const { user } = useAuth();
    const [companies, setCompanies] = useState<Company[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [newCo, setNewCo] = useState('');
    const [newCat, setNewCat] = useState('');
    const [error, setError] = useState('');
    const [loadingCo, setLoadingCo] = useState(false);
    const [loadingCat, setLoadingCat] = useState(false);

    const loadLookups = async () => {
        const [co, ca] = await Promise.all([api.companies.list(), api.categories.list()]);
        setCompanies(co.data.companies); setCategories(ca.data.categories);
    };
    useEffect(() => { loadLookups(); }, []);

    const addCompany = async (e: React.FormEvent) => {
        e.preventDefault(); if (!newCo.trim()) return; setLoadingCo(true); setError('');
        try { await api.companies.create(newCo.trim()); setNewCo(''); await loadLookups(); }
        catch (err) { setError(err instanceof ApiError ? err.message : 'Failed'); }
        finally { setLoadingCo(false); }
    };

    const deleteCompany = async (id: string) => {
        try { await api.companies.delete(id); await loadLookups(); }
        catch (err) { setError(err instanceof ApiError ? err.message : 'Cannot delete — records use this company'); }
    };

    const addCategory = async (e: React.FormEvent) => {
        e.preventDefault(); if (!newCat.trim()) return; setLoadingCat(true); setError('');
        try { await api.categories.create(newCat.trim()); setNewCat(''); await loadLookups(); }
        catch (err) { setError(err instanceof ApiError ? err.message : 'Failed'); }
        finally { setLoadingCat(false); }
    };

    const deleteCategory = async (id: string) => {
        try { await api.categories.delete(id); await loadLookups(); }
        catch (err) { setError(err instanceof ApiError ? err.message : 'Cannot delete — records use this category'); }
    };

    const glassInputClass = 'w-full bg-black/30 border border-white/[0.05] hover:border-slate-500/30 rounded-2xl pl-4 pr-12 py-3.5 text-sm text-white/90 placeholder:text-white/30 focus:outline-none focus:border-slate-400/50 transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)]';

    return (
        <div className="max-w-5xl mx-auto animate-in fade-in duration-700">

            {error && (
                <div className="px-5 py-3 rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300 text-xs mb-6 flex items-center justify-between">
                    {error}
                    <button onClick={() => setError('')} className="ml-2 underline shrink-0 text-red-400">Dismiss</button>
                </div>
            )}

            {/* User Avatar Section */}
            {user && (
                <div className="flex items-center gap-6 mb-12">
                    <div className="relative">
                        <div className="absolute inset-0 bg-slate-500 blur-2xl opacity-40 rounded-full" />
                        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-white/[0.1] to-white/[0.02] border border-white/[0.15] backdrop-blur-xl shadow-2xl flex items-center justify-center relative overflow-hidden">
                            <User className="w-10 h-10 text-white/80" />
                        </div>
                    </div>
                    <div>
                        <h1 className="text-4xl font-bold text-white tracking-tight mb-2">{user.firstName} {user.lastName}</h1>
                        <p className="text-lg text-white/40 font-light flex items-center gap-2">
                            <span className="w-4 h-4 inline-block">✉</span> {user.email}
                        </p>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Companies Widget */}
                <GlassPanel className="p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2">
                            <Building2 className="w-3 h-3 text-slate-400" /> Managed Companies
                        </h3>
                        <span className="text-xs font-mono text-slate-300 bg-slate-400/10 px-2 py-0.5 rounded border border-slate-400/30">{companies.length}</span>
                    </div>

                    <div className="space-y-3 mb-6 max-h-48 overflow-y-auto custom-scrollbar">
                        {companies.length === 0 && <p className="text-xs text-white/30 text-center py-3">No companies yet</p>}
                        {companies.map(c => (
                            <div key={c.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.05] group hover:bg-white/[0.06] transition-colors cursor-default">
                                <div className="w-8 h-8 rounded-lg bg-black/40 flex items-center justify-center border border-white/10">
                                    <Building2 className="w-4 h-4 text-white/60 group-hover:text-slate-300 transition-colors" />
                                </div>
                                <span className="text-sm text-white/80 font-medium flex-1 truncate">{c.name}</span>
                                <button onClick={() => deleteCompany(c.id)}
                                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:bg-red-500/10 p-1.5 rounded-lg transition-all">
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={addCompany} className="relative group">
                        <input
                            type="text" value={newCo} onChange={e => setNewCo(e.target.value)}
                            placeholder="Add new company..."
                            className={glassInputClass}
                        />
                        <button type="submit" disabled={loadingCo} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors disabled:opacity-50">
                            {loadingCo ? <Loader2 size={14} className="animate-spin" /> : <Plus className="w-4 h-4" />}
                        </button>
                    </form>
                </GlassPanel>

                {/* Categories Widget */}
                <GlassPanel className="p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2">
                            <LayoutGrid className="w-3 h-3 text-slate-400" /> Managed Categories
                        </h3>
                        <span className="text-xs font-mono text-slate-300 bg-slate-400/10 px-2 py-0.5 rounded border border-slate-400/30">{categories.length}</span>
                    </div>

                    <div className="space-y-3 mb-6 max-h-48 overflow-y-auto custom-scrollbar">
                        {categories.length === 0 && <p className="text-xs text-white/30 text-center py-3">No categories yet</p>}
                        {categories.map(c => (
                            <div key={c.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.05] group hover:bg-white/[0.06] transition-colors cursor-default">
                                <div className="w-8 h-8 rounded-lg bg-black/40 flex items-center justify-center border border-white/10">
                                    <LayoutGrid className="w-4 h-4 text-white/60 group-hover:text-slate-300 transition-colors" />
                                </div>
                                <span className="text-sm text-white/80 font-medium flex-1 truncate">{c.name}</span>
                                <button onClick={() => deleteCategory(c.id)}
                                    className="opacity-0 group-hover:opacity-100 text-red-400 hover:bg-red-500/10 p-1.5 rounded-lg transition-all">
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={addCategory} className="relative group">
                        <input
                            type="text" value={newCat} onChange={e => setNewCat(e.target.value)}
                            placeholder="Add new category..."
                            className={glassInputClass}
                        />
                        <button type="submit" disabled={loadingCat} className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors disabled:opacity-50">
                            {loadingCat ? <Loader2 size={14} className="animate-spin" /> : <Plus className="w-4 h-4" />}
                        </button>
                    </form>
                </GlassPanel>
            </div>
        </div>
    );
}
