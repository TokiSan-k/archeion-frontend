'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import confetti from 'canvas-confetti';
import { api, Company, Category } from '@/lib/api';
import { ApiError } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Loader2, Paperclip, X, Building2, LayoutGrid, Hash, MapPin, FileText, Mail, Users, MoreHorizontal, LinkIcon, ChevronDown } from 'lucide-react';

import GlassPanel from '@/components/ui/GlassPanel';
import GlassButton from '@/components/ui/GlassButton';

const EMPTY_FORM = {
    uji: '',
    jobLink: '',
    country: '',
    city: '',
    emailUsed: '',
    companyId: '',
    categoryId: '',
    referralName: '',
    referralEmail: '',
    notes: '',
};

function buildResumeFilename(firstName: string, lastName: string, uji: string, file: File): string {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const ext = file.name.slice(file.name.lastIndexOf('.'));
    const id = uji.trim() || date;
    return `${firstName}${lastName}_${id}_${date}${ext}`;
}

function downloadRenamed(file: File, newName: string) {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url; a.download = newName;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
}

const inputClass = 'w-full bg-black/20 hover:bg-black/40 border border-white/[0.05] hover:border-slate-500/30 rounded-2xl px-5 py-3.5 text-sm text-white/90 placeholder:text-white/20 focus:outline-none focus:border-slate-400/50 focus:bg-white/[0.02] transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)]';
const selectClass = `${inputClass} pr-10 appearance-none cursor-pointer`;
const labelClass = 'text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2 pl-1 mb-2';

export default function HomePage() {
    const { user } = useAuth();
    const [form, setForm] = useState(EMPTY_FORM);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [generatedFilename, setGeneratedFilename] = useState('');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [showSuccess, setShowSuccess] = useState(false);
    const [successExiting, setSuccessExiting] = useState(false);

    const loadLookups = useCallback(async () => {
        const [co, ca] = await Promise.all([api.companies.list(), api.categories.list()]);
        setCompanies(co.data.companies);
        setCategories(ca.data.categories);
    }, []);

    useEffect(() => { loadLookups(); }, [loadLookups]);

    const set = (k: keyof typeof EMPTY_FORM) =>
        (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
            setForm(f => ({ ...f, [k]: e.target.value }));

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0] ?? null;
        if (file && file.size > 1 * 1024 * 1024) {
            setError(`Resume must be under 1 MB. File is ${(file.size / 1024 / 1024).toFixed(2)} MB.`);
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        setResumeFile(file);
        if (file && user) setGeneratedFilename(buildResumeFilename(user.firstName, user.lastName, form.uji, file));
        else setGeneratedFilename('');
    };

    useEffect(() => {
        if (resumeFile && user)
            setGeneratedFilename(buildResumeFilename(user.firstName, user.lastName, form.uji, resumeFile));
    }, [form.uji, resumeFile, user]);

    const clearResume = () => {
        setResumeFile(null); setGeneratedFilename('');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault(); setError(''); setSuccess('');
        if (!form.companyId) { setError('Select a company — add companies in Profile.'); return; }
        if (!form.categoryId) { setError('Select a category — add categories in Profile.'); return; }
        setLoading(true);
        try {
            const result = await api.records.create({
                uji: form.uji || undefined, jobLink: form.jobLink, country: form.country,
                city: form.city || undefined, emailUsed: form.emailUsed || undefined,
                companyId: form.companyId, categoryId: form.categoryId,
                referralName: form.referralName || undefined, referralEmail: form.referralEmail || undefined,
                notes: form.notes || undefined, resumeFilename: generatedFilename || undefined,
            });
            if (resumeFile) {
                if (user?.resumeStoragePref === 'CLOUD') await api.resume.upload(result.data.record.id, resumeFile);
                else downloadRenamed(resumeFile, generatedFilename || resumeFile.name);
            }
            setForm(EMPTY_FORM); clearResume();
            // Trigger success overlay + confetti
            setShowSuccess(true);
            setSuccessExiting(false);
            const duration = 2500;
            const end = Date.now() + duration;
            const frame = () => {
                confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0, y: 0.6 }, colors: ['#a786ff', '#fd8bbc', '#eca184', '#f8deb1'] });
                confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1, y: 0.6 }, colors: ['#a786ff', '#fd8bbc', '#eca184', '#f8deb1'] });
                if (Date.now() < end) requestAnimationFrame(frame);
            };
            frame();
            setTimeout(() => {
                setSuccessExiting(true);
                setTimeout(() => { setShowSuccess(false); setSuccessExiting(false); }, 500);
            }, 4000);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Failed to save record');
        } finally { setLoading(false); }
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-6xl mx-auto animate-in fade-in duration-700 relative">

            {/* Alerts */}
            {error && (
                <div className="px-5 py-3 rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300 text-xs mb-4">
                    {error}
                </div>
            )}
            {success && (
                <div className="px-5 py-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs font-medium mb-4">
                    ✓ {success}
                </div>
            )}

            {/* Outer Glass Container */}
            <GlassPanel className="p-5 md:p-6 relative overflow-hidden">

                {/* ── Success Overlay ── */}
                {showSuccess && (
                    <div
                        onClick={() => { setSuccessExiting(true); setTimeout(() => { setShowSuccess(false); setSuccessExiting(false); }, 500); }}
                        className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md rounded-[inherit] cursor-pointer transition-all duration-500 ${successExiting ? 'opacity-0 scale-95' : 'opacity-100 scale-100 animate-in fade-in zoom-in-95 duration-500'
                            }`}
                    >
                        <div className="text-6xl mb-5">🎉</div>
                        <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight mb-2">Congratulations!</h2>
                        <p className="text-white/50 text-sm mb-6">Hope this is the last application.</p>
                        <div className="px-5 py-2.5 rounded-full border border-white/10 bg-white/[0.05] text-xs text-white/40">
                            Click anywhere to dismiss
                        </div>
                    </div>
                )}
                <div className="space-y-5">

                    {/* ── Header: Title | Status Badge | Save Button ── */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.06]">
                        <div>
                            <h1 className="text-2xl font-bold text-white tracking-tight">New Record</h1>
                            <p className="text-sm text-white/40 mt-1">Fill in the details to log a new job application.</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="px-4 py-2 rounded-full border border-dashed border-white/20 bg-white/[0.03] text-xs text-white/50 font-medium tracking-wide flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/70"></span>
                                Status: Applied
                            </div>
                            <GlassButton type="submit" primary disabled={loading} className="px-6">
                                {loading && <Loader2 size={14} className="animate-spin" />}
                                {loading ? 'Saving…' : 'Save Record'}
                            </GlassButton>
                        </div>
                    </div>

                    {/* ── Row 1: Company Details (65%) | Location Info + Resume (35%) ── */}
                    <div className="flex flex-col md:flex-row gap-5">

                        {/* Company Details — 65% */}
                        <GlassPanel className="p-5 md:w-[65%]">
                            <h2 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2 mb-5">
                                <Building2 className="w-3.5 h-3.5 text-slate-400" /> Company Details
                            </h2>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className={labelClass}><Building2 className="w-3 h-3 text-slate-400/70" /> Company <span className="text-slate-400">*</span></label>
                                        <div className="relative">
                                            <select value={form.companyId} onChange={set('companyId')} required className={selectClass}>
                                                <option value="" className="bg-[#05050a] text-white/40">{companies.length === 0 ? 'None — add in Profile first' : '— Select company —'}</option>
                                                {companies.map(c => <option key={c.id} value={c.id} className="bg-[#05050a] text-white">{c.name}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className={labelClass}><LayoutGrid className="w-3 h-3 text-slate-400/70" /> Category <span className="text-slate-400">*</span></label>
                                        <div className="relative">
                                            <select value={form.categoryId} onChange={set('categoryId')} required className={selectClass}>
                                                <option value="" className="bg-[#05050a] text-white/40">{categories.length === 0 ? 'None — add in Profile first' : '— Select category —'}</option>
                                                {categories.map(c => <option key={c.id} value={c.id} className="bg-[#05050a] text-white">{c.name}</option>)}
                                            </select>
                                            <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none" />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className={labelClass}><Hash className="w-3 h-3 text-slate-400/70" /> Unique Job ID</label>
                                    <input type="text" value={form.uji} onChange={set('uji')} maxLength={50} placeholder="e.g. GOOG-2024-001" className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}><LinkIcon className="w-3 h-3 text-slate-400/70" /> Job Link <span className="text-slate-400">*</span></label>
                                    <input type="url" value={form.jobLink} onChange={set('jobLink')} required placeholder="https://..." className={inputClass} />
                                </div>
                                <div>
                                    <label className={labelClass}><Mail className="w-3 h-3 text-slate-400/70" /> Email Used</label>
                                    <input type="email" value={form.emailUsed} onChange={set('emailUsed')} maxLength={75} placeholder="you@example.com" className={inputClass} />
                                </div>
                            </div>
                        </GlassPanel>

                        {/* Right column — 35%: Location Info stacked above Resume */}
                        <div className="md:w-[35%] flex flex-col gap-5">

                            {/* Location Info */}
                            <GlassPanel className="p-5 flex-1">
                                <h2 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2 mb-5">
                                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> Location Info
                                </h2>
                                <div className="space-y-4">
                                    <div>
                                        <label className={labelClass}>Country <span className="text-slate-400">*</span></label>
                                        <input type="text" value={form.country} onChange={set('country')} required maxLength={60} placeholder="Canada" className={inputClass} />
                                    </div>
                                    <div>
                                        <label className={labelClass}>City</label>
                                        <input type="text" value={form.city} onChange={set('city')} maxLength={100} placeholder="Toronto" className={inputClass} />
                                    </div>
                                </div>
                            </GlassPanel>

                            {/* Resume */}
                            <GlassPanel className="p-5">
                                <h2 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2 mb-4">
                                    <Paperclip className="w-3.5 h-3.5 text-slate-400" /> Resume
                                </h2>
                                {resumeFile ? (
                                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/20 border border-slate-500/20">
                                        <div className="w-9 h-9 rounded-xl bg-white/[0.05] flex items-center justify-center shrink-0">
                                            <FileText className="w-4 h-4 text-white/60" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-white/90 truncate">{resumeFile.name}</p>
                                            {generatedFilename && (
                                                <p className="text-[10px] text-white/40 truncate mt-0.5">
                                                    Saves as: <span className="font-mono">{generatedFilename}</span>
                                                </p>
                                            )}
                                        </div>
                                        <button type="button" onClick={clearResume} className="text-white/40 hover:text-red-400 transition-colors shrink-0">
                                            <X size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="relative group cursor-pointer block h-[80px]">
                                        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-white/[0.05] rounded-2xl border border-dashed border-white/[0.15] group-hover:border-slate-400/50 transition-colors" />
                                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5">
                                            <div className="w-8 h-8 rounded-full bg-white/[0.05] group-hover:bg-slate-500/20 group-hover:text-slate-300 transition-colors flex items-center justify-center text-white/40">
                                                <UploadCloudIcon className="w-4 h-4" />
                                            </div>
                                            <span className="text-[11px] text-white/40 group-hover:text-white/70 transition-colors">Click to attach (Max 1MB)</span>
                                        </div>
                                        <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="hidden" />
                                    </label>
                                )}
                            </GlassPanel>
                        </div>
                    </div>

                    {/* ── Row 2: Additional Details (full width) ── */}
                    <GlassPanel className="p-5">
                        <h2 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2 mb-5">
                            <MoreHorizontal className="w-3.5 h-3.5 text-slate-400" /> Additional Details
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label className={labelClass}><Users className="w-3 h-3 text-slate-400/70" /> Referral Name</label>
                                <input type="text" value={form.referralName} onChange={set('referralName')} maxLength={50} placeholder="Jane Doe" className={inputClass} />
                            </div>
                            <div>
                                <label className={labelClass}><Mail className="w-3 h-3 text-slate-400/70" /> Referral Email</label>
                                <input type="email" value={form.referralEmail} onChange={set('referralEmail')} maxLength={75} placeholder="jane@co.com" className={inputClass} />
                            </div>
                            <div className="sm:col-span-2">
                                <label className={labelClass}>Notes</label>
                                <textarea value={form.notes} onChange={set('notes')} rows={2} placeholder="Add research, interview prep, or general notes..." className={`${inputClass} resize-none`} />
                            </div>
                        </div>
                    </GlassPanel>
                </div>
            </GlassPanel>

        </form>
    );
}

function UploadCloudIcon({ className }: { className?: string }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
            <path d="M12 12v9" />
            <path d="m16 16-4-4-4 4" />
        </svg>
    );
}
