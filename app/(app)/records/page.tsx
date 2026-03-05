'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { api, JobRecord, Status, Company, Category } from '@/lib/api';
import StatusBadge from '@/components/StatusBadge';
import GlassPanel from '@/components/ui/GlassPanel';
import GlassButton from '@/components/ui/GlassButton';
import { ChevronDown, ChevronUp, ExternalLink, Trash2, Edit2, Loader2, Filter, Download, Building2, MapPin, Clock, Mail, FileText, Paperclip, Users, CheckCircle2, Circle, Hash, Globe, X } from 'lucide-react';
import { ApiError } from '@/lib/api';

const STATUSES: Status[] = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN'];

const selectClass = 'bg-black/20 hover:bg-black/40 border border-white/[0.05] hover:border-slate-500/30 rounded-2xl px-4 py-2.5 text-xs text-white/90 focus:outline-none focus:border-slate-400/50 focus:bg-white/[0.02] transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)] appearance-none';

// ── Status Timeline (interactive) ──────────────────────────────────────────────
function StatusTimeline({ currentStatus, onStatusChange, saving }: { currentStatus: Status; onStatusChange: (s: Status) => Promise<void>; saving: boolean }) {
    const steps = [
        { status: 'APPLIED' as Status, label: 'Applied' },
        { status: 'SCREENING' as Status, label: 'Screening' },
        { status: 'INTERVIEW' as Status, label: 'Interview' },
        { status: 'OFFER' as Status, label: 'Offer' },
    ];

    const currentIdx = steps.findIndex(s => s.status === currentStatus);
    const isTerminal = currentStatus === 'REJECTED' || currentStatus === 'WITHDRAWN';
    const [pendingStatus, setPendingStatus] = useState<Status | null>(null);
    const hasChange = pendingStatus !== null && pendingStatus !== currentStatus;

    const handleStepClick = (status: Status) => {
        if (status === currentStatus) { setPendingStatus(null); return; }
        setPendingStatus(status);
    };

    const handleSave = async () => {
        if (!pendingStatus) return;
        await onStatusChange(pendingStatus);
        setPendingStatus(null);
    };

    const handleTerminal = async (status: Status) => {
        await onStatusChange(status);
        setPendingStatus(null);
    };

    const selectedIdx = pendingStatus ? steps.findIndex(s => s.status === pendingStatus) : currentIdx;

    return (
        <div className="bg-black/20 backdrop-blur-md border border-white/[0.05] rounded-3xl p-6 shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)]">
            <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mb-6">Application Journey</h3>
            {isTerminal && !pendingStatus ? (
                <>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-full bg-red-500/20 border border-red-400/30 flex items-center justify-center">
                            <Circle className="w-4 h-4 text-red-300" />
                        </div>
                        <span className="text-sm text-red-300 font-medium">{currentStatus === 'REJECTED' ? 'Rejected' : 'Withdrawn'}</span>
                    </div>
                    <div className="flex items-center gap-2 pt-4 border-t border-white/[0.06]">
                        <span className="text-xs text-white/30">Change to:</span>
                        {steps.map(step => (
                            <button key={step.status} onClick={() => handleTerminal(step.status)}
                                disabled={saving}
                                className="px-3 py-1.5 rounded-full text-xs text-white/50 border border-white/[0.08] bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/[0.15] hover:text-white/80 transition-all disabled:opacity-50">
                                {step.label}
                            </button>
                        ))}
                    </div>
                </>
            ) : (
                <>
                    <div className="relative flex justify-between">
                        {/* Background line — centered with circles (20px = half of 40px circle) */}
                        <div className="absolute top-[20px] left-5 right-5 h-0.5 bg-white/[0.05] -translate-y-1/2 z-0" />
                        {/* Progress line */}
                        {selectedIdx >= 0 && (
                            <div
                                className={`absolute top-[20px] left-5 h-0.5 -translate-y-1/2 z-0 transition-all duration-500 ${pendingStatus ? 'bg-sky-400/50 shadow-[0_0_10px_rgba(56,189,248,0.5)]' : 'bg-slate-400/50 shadow-[0_0_10px_rgba(148,163,184,0.5)]'
                                    }`}
                                style={{ width: `calc(${(selectedIdx / (steps.length - 1)) * 100}% - 40px)` }}
                            />
                        )}
                        {steps.map((step, i) => {
                            const isDone = i <= selectedIdx;
                            const isActive = pendingStatus === step.status;
                            return (
                                <button key={step.status} onClick={() => handleStepClick(step.status)}
                                    className="relative z-10 flex flex-col items-center gap-3 group cursor-pointer">
                                    {isDone ? (
                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-xl transition-all duration-300 ${isActive
                                            ? 'bg-sky-500/20 border-2 border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.4)]'
                                            : 'bg-slate-500/20 border-2 border-slate-400 shadow-[0_0_20px_rgba(148,163,184,0.4)]'
                                            }`}>
                                            <CheckCircle2 className={`w-5 h-5 ${isActive ? 'text-sky-300' : 'text-slate-300'}`} />
                                        </div>
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-[#0a0a0f] border border-white/[0.1] flex items-center justify-center backdrop-blur-xl transition-all group-hover:border-slate-500/50 group-hover:bg-white/[0.05]">
                                            <Circle className="w-4 h-4 text-white/20 group-hover:text-white/40 transition-colors" />
                                        </div>
                                    )}
                                    <div className="text-center">
                                        <div className={`text-sm font-medium transition-colors ${isActive ? 'text-sky-300' : isDone ? 'text-slate-200' : 'text-white/40'}`}>{step.label}</div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    {/* Action bar — Save + Rejected / Withdrawn */}
                    {hasChange && (
                        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-white/[0.06] animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <GlassButton primary onClick={handleSave} disabled={saving} className="!py-2 !px-5 text-xs">
                                {saving && <Loader2 size={12} className="animate-spin" />}
                                {saving ? 'Saving…' : 'Save Status'}
                            </GlassButton>
                            <GlassButton onClick={() => setPendingStatus(null)} className="!py-2 !px-4 text-xs">Cancel</GlassButton>
                            <div className="flex items-center gap-2 ml-auto">
                                <button onClick={() => handleTerminal('REJECTED')} disabled={saving}
                                    className="px-3 py-1.5 rounded-full text-xs text-red-400/70 border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 hover:text-red-300 transition-all disabled:opacity-50">
                                    Rejected
                                </button>
                                <button onClick={() => handleTerminal('WITHDRAWN')} disabled={saving}
                                    className="px-3 py-1.5 rounded-full text-xs text-amber-400/70 border border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10 hover:text-amber-300 transition-all disabled:opacity-50">
                                    Withdrawn
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

// ── Detail Panel Section ───────────────────────────────────────────────────────
function DetailSection({ icon: Icon, label, children }: { icon: React.ElementType; label: string; children: React.ReactNode }) {
    return (
        <div className="bg-white/[0.02] border border-white/[0.05] rounded-3xl p-6">
            <h3 className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                <Icon className="w-3 h-3 text-slate-400" /> {label}
            </h3>
            {children}
        </div>
    );
}

// ── Record Card (master list) ──────────────────────────────────────────────────
function RecordCard({ record, isSelected, onClick, onDeleted }: { record: JobRecord; isSelected: boolean; onClick: () => void; onDeleted: () => void }) {
    const date = new Date(record.appliedAt).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const handleDeleteClick = (e: React.MouseEvent) => {
        e.stopPropagation();
        setConfirmingDelete(true);
    };
    const cancelDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        setConfirmingDelete(false);
    };
    const performDelete = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setDeleting(true);
        try { await api.records.delete(record.id); onDeleted(); } finally { setDeleting(false); }
    };

    return (
        <div className="relative group cursor-pointer" onClick={onClick}>
            {isSelected && (
                <div className="absolute inset-0 bg-gradient-to-r from-slate-500/10 to-sky-500/10 rounded-[1.5rem] blur-xl opacity-50" />
            )}
            <div className={`relative p-5 rounded-[1.5rem] transition-all duration-300 overflow-hidden ${isSelected
                ? 'bg-white/[0.05] border border-slate-500/30 shadow-lg backdrop-blur-xl'
                : 'bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.04] hover:border-white/[0.12]'
                }`}>
                <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-400/20 to-sky-400/20 border border-slate-500/30 flex items-center justify-center shrink-0">
                            <Building2 className="w-5 h-5 text-slate-200" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-white">{record.uji || record.company.name}</h3>
                            <p className="text-xs text-white/50">{record.uji ? record.company.name : record.category.name}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <StatusBadge status={record.status} />
                        <button onClick={handleDeleteClick}
                            className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all">
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
                <div className="flex items-center gap-4 text-xs text-white/40 mt-4 pt-4 border-t border-white/[0.05]">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{record.country}{record.city ? `, ${record.city}` : ''}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{date}</span>
                </div>

                {/* Delete Confirmation Overlay — covers the card */}
                {confirmingDelete && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-md rounded-[inherit] animate-in fade-in zoom-in-95 duration-200">
                        <Trash2 className="w-5 h-5 text-red-400 mb-2" />
                        <p className="text-sm font-medium text-white mb-3">Delete this record?</p>
                        <div className="flex items-center gap-2">
                            <GlassButton onClick={(e?: React.MouseEvent) => { e?.stopPropagation(); setConfirmingDelete(false); }} className="!py-1.5 !px-4 text-xs">Cancel</GlassButton>
                            <GlassButton onClick={(e?: React.MouseEvent) => { e?.stopPropagation(); performDelete(e as React.MouseEvent); }} disabled={deleting}
                                className="!py-1.5 !px-4 text-xs !bg-red-500/20 !border-red-500/30 !text-red-300 hover:!bg-red-500/30">
                                {deleting && <Loader2 size={10} className="animate-spin" />}
                                {deleting ? 'Deleting…' : 'Confirm'}
                            </GlassButton>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Spatial Detail View (right panel) ──────────────────────────────────────────
function RecordDetailView({ record, onClose, onUpdated }: { record: JobRecord; onClose: () => void; onUpdated: () => void }) {
    const [saving, setSaving] = useState(false);
    const [downloading, setDownloading] = useState(false);

    const handleStatusChange = async (status: Status) => {
        setSaving(true);
        try { await api.records.update(record.id, { status }); onUpdated(); }
        finally { setSaving(false); }
    };

    const handleDownloadResume = async () => {
        setDownloading(true);
        try {
            if (record.resumeStorageKey) {
                const res = await api.resume.getDownloadUrl(record.id);
                window.open(res.data.url, '_blank');
            } else if (record.resumeFilename) {
                alert(`Resume is stored locally as:\n${record.resumeFilename}`);
            }
        } finally { setDownloading(false); }
    };

    const date = new Date(record.appliedAt).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });

    return (
        <GlassPanel glowColor="bg-gradient-to-br from-slate-400/10 to-sky-400/10" className="h-full p-8 lg:p-10 overflow-y-auto flex flex-col">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-10">
                <div className="flex items-center gap-6">
                    <div className="relative">
                        <div className="absolute inset-0 bg-slate-400 blur-2xl opacity-20 rounded-3xl" />
                        <div className="w-24 h-24 rounded-3xl bg-black/40 border border-slate-500/30 backdrop-blur-xl shadow-2xl flex items-center justify-center relative overflow-hidden">
                            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent" />
                            <Building2 className="w-10 h-10 text-slate-200" strokeWidth={1.5} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center gap-3 flex-wrap">
                            <h1 className="text-3xl font-semibold tracking-tight text-white/95">{record.uji || record.company.name}</h1>
                            {record.uji && (
                                <span className="px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.1] text-xs font-mono text-white/60 tracking-wider flex items-center gap-1">
                                    <Building2 className="w-3 h-3" /> {record.company.name}
                                </span>
                            )}
                        </div>
                        <p className="text-lg text-white/50 font-light flex items-center gap-3 flex-wrap">
                            Category: {record.category.name} <span className="text-white/20">•</span>
                            <span className="flex items-center gap-1"><MapPin className="w-4 h-4 text-slate-400/50" />{record.country}{record.city ? `, ${record.city}` : ''}</span>
                            <span className="text-white/20">•</span>
                            <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-slate-400/50" />{date}</span>
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-3 w-full md:w-auto shrink-0">
                    {record.resumeFilename && (
                        <GlassButton primary icon={Download} className="w-full" onClick={handleDownloadResume} disabled={downloading}>
                            {downloading ? 'Downloading…' : 'Download Resume'}
                        </GlassButton>
                    )}
                    <GlassButton icon={Globe} className="w-full text-xs !py-2.5" onClick={() => window.open(record.jobLink, '_blank')}>
                        Visit Job Posting
                    </GlassButton>
                    <button onClick={onClose} className="lg:hidden text-white/40 hover:text-white transition-colors text-xs underline underline-offset-2 mt-1">
                        ← Back to list
                    </button>
                </div>
            </div>

            {/* Status Timeline */}
            <div className="mb-10">
                <StatusTimeline currentStatus={record.status} onStatusChange={handleStatusChange} saving={saving} />
            </div>

            {/* Detail Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1">
                <div className="space-y-6">
                    {record.emailUsed && (
                        <DetailSection icon={Mail} label="Contact Used">
                            <p className="text-white/90 font-medium">{record.emailUsed}</p>
                        </DetailSection>
                    )}
                    <DetailSection icon={Users} label="Referral Information">
                        <div className="space-y-3">
                            <div>
                                <span className="text-xs text-white/40 block mb-1">Name</span>
                                <span className="text-sm text-white/80">{record.referralName || 'None provided'}</span>
                            </div>
                            <div>
                                <span className="text-xs text-white/40 block mb-1">Email</span>
                                <span className="text-sm text-white/80">{record.referralEmail || '—'}</span>
                            </div>
                        </div>
                    </DetailSection>
                </div>

                <div className="space-y-6">
                    <DetailSection icon={FileText} label="Research Notes">
                        <p className="text-sm text-white/70 leading-relaxed font-light">
                            {record.notes || 'No notes added.'}
                        </p>
                    </DetailSection>
                    {record.resumeFilename && (
                        <DetailSection icon={Paperclip} label="Attached File">
                            <div className="flex items-center gap-3 p-3 rounded-2xl bg-black/30 border border-white/[0.05]">
                                <div className="w-10 h-10 rounded-xl bg-white/[0.05] flex items-center justify-center">
                                    <FileText className="w-5 h-5 text-white/60" />
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className="text-sm text-white/90 truncate">{record.resumeFilename}</p>
                                </div>
                            </div>
                        </DetailSection>
                    )}
                </div>
            </div>

            {/* Bottom Actions */}
        </GlassPanel>
    );
}

// ── Expandable Record Row (mobile fallback) ────────────────────────────────────
function ExpandableRecordRow({ record, onDeleted, onUpdated }: { record: JobRecord; onDeleted: () => void; onUpdated: () => void }) {
    const [expanded, setExpanded] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);

    const handleDelete = () => setConfirmingDelete(true);
    const cancelDelete = () => setConfirmingDelete(false);

    useEffect(() => {
        document.documentElement.style.overflow = confirmingDelete ? 'hidden' : '';
        return () => { document.documentElement.style.overflow = ''; };
    }, [confirmingDelete]);
    const performDelete = async () => {
        setDeleting(true);
        try { await api.records.delete(record.id); onDeleted(); } finally { setDeleting(false); }
    };

    const handleStatusChange = async (status: Status) => {
        setSaving(true);
        try { await api.records.update(record.id, { status }); onUpdated(); }
        finally { setSaving(false); }
    };

    const handleDownloadResume = async () => {
        setDownloading(true);
        try {
            if (record.resumeStorageKey) {
                const res = await api.resume.getDownloadUrl(record.id);
                window.open(res.data.url, '_blank');
            } else if (record.resumeFilename) {
                alert(`Resume is stored locally as:\n${record.resumeFilename}`);
            }
        } finally { setDownloading(false); }
    };

    const date = new Date(record.appliedAt).toLocaleDateString('en-CA', { year: 'numeric', month: 'short', day: 'numeric' });

    return (
        <div className="relative group">
            {expanded && <div className="absolute inset-0 bg-gradient-to-r from-slate-500/10 to-sky-500/10 rounded-[1.5rem] blur-xl opacity-50" />}
            <div className={`relative rounded-[1.5rem] overflow-hidden transition-all duration-300 ${expanded ? 'bg-white/[0.05] border border-slate-500/30 shadow-lg backdrop-blur-xl' : 'bg-white/[0.02] border border-white/[0.08] hover:bg-white/[0.04] hover:border-white/[0.12]'}`}>
                <div className="flex items-center gap-4 px-5 py-4 cursor-pointer" onClick={() => setExpanded(e => !e)}>
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-400/20 to-sky-400/20 border border-slate-500/30 flex items-center justify-center shrink-0">
                        <Building2 className="w-5 h-5 text-slate-200" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-white truncate">{record.uji || record.company.name}</p>
                            {record.uji && <span className="text-[10px] text-white/50 bg-white/[0.05] border border-white/[0.1] px-2 py-0.5 rounded-lg font-mono shrink-0">{record.company.name}</span>}
                        </div>
                        <p className="text-xs text-white/40 mt-0.5">{record.category.name} · {record.country}{record.city ? `, ${record.city}` : ''} · {date}</p>
                    </div>
                    <StatusBadge status={record.status} />
                    <span className="text-white/30">{expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</span>
                </div>

                {expanded && (
                    <div className="px-5 pb-6 space-y-6">
                        <StatusTimeline currentStatus={record.status} onStatusChange={handleStatusChange} saving={saving} />
                        <div className="grid grid-cols-1 gap-4">
                            {record.emailUsed && (
                                <DetailSection icon={Mail} label="Contact Used">
                                    <p className="text-white/90 text-sm">{record.emailUsed}</p>
                                </DetailSection>
                            )}
                            {record.notes && (
                                <DetailSection icon={FileText} label="Notes">
                                    <p className="text-sm text-white/70 leading-relaxed">{record.notes}</p>
                                </DetailSection>
                            )}
                            {record.resumeFilename && (
                                <DetailSection icon={Paperclip} label="Resume">
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm text-white/80 truncate flex-1 font-mono">{record.resumeFilename}</p>
                                        <button onClick={handleDownloadResume} disabled={downloading} className="text-white/50 hover:text-white p-2 rounded-xl hover:bg-white/[0.05] transition-colors">
                                            {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                                        </button>
                                    </div>
                                </DetailSection>
                            )}
                        </div>
                        {(record.referralName || record.referralEmail) && (
                            <DetailSection icon={Users} label="Referral Information">
                                <div className="space-y-3">
                                    <div>
                                        <span className="text-xs text-white/40 block mb-1">Name</span>
                                        <span className="text-sm text-white/80">{record.referralName || 'None provided'}</span>
                                    </div>
                                    <div>
                                        <span className="text-xs text-white/40 block mb-1">Email</span>
                                        <span className="text-sm text-white/80">{record.referralEmail || '—'}</span>
                                    </div>
                                </div>
                            </DetailSection>
                        )}
                        <div className="flex items-center gap-3 pt-4 border-t border-white/[0.05]">
                            <GlassButton onClick={handleDelete} disabled={deleting} icon={deleting ? Loader2 : Trash2}
                                className="ml-auto !py-2.5 !px-4 text-xs !border-red-500/20 !text-red-400 hover:!bg-red-500/10 hover:!text-red-300">
                                Delete
                            </GlassButton>
                        </div>

                        {/* Delete Confirmation Overlay — Full Screen */}
                        {confirmingDelete && (
                            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/70 backdrop-blur-md animate-in fade-in zoom-in-95 duration-300">
                                <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-5">
                                    <Trash2 className="w-7 h-7 text-red-400" />
                                </div>
                                <h2 className="text-xl font-bold text-white mb-1">Delete this record?</h2>
                                <p className="text-sm text-white/40 mb-6">This action cannot be undone.</p>
                                <div className="flex items-center gap-3">
                                    <GlassButton onClick={cancelDelete} className="!py-2.5 !px-6 text-xs">Cancel</GlassButton>
                                    <GlassButton onClick={performDelete} disabled={deleting}
                                        className="!py-2.5 !px-6 text-xs !bg-red-500/20 !border-red-500/30 !text-red-300 hover:!bg-red-500/30">
                                        {deleting && <Loader2 size={12} className="animate-spin" />}
                                        {deleting ? 'Deleting…' : 'Confirm Delete'}
                                    </GlassButton>
                                </div>
                            </div>
                        )}
                        <div className="flex gap-3">
                            <GlassButton icon={Globe} className="text-xs !py-2" onClick={() => window.open(record.jobLink, '_blank')}>Visit Posting</GlassButton>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ── Records page ───────────────────────────────────────────────────────────────
export default function RecordsPage() {
    const [records, setRecords] = useState<JobRecord[]>([]);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [filters, setFilters] = useState({ status: '', companyId: '', categoryId: '' });
    const [loading, setLoading] = useState(true);
    const [selectedRecord, setSelectedRecord] = useState<JobRecord | null>(null);
    // Controls the detail panel slide animation
    const [detailVisible, setDetailVisible] = useState(false);
    // When true, the panel is animating out — keeps DOM mounted while sliding
    const [isClosing, setIsClosing] = useState(false);
    // The record to render (stays set during close animation)
    const [renderedRecord, setRenderedRecord] = useState<JobRecord | null>(null);
    // List is narrow only when a record is actively selected (not during close)
    const showNarrowList = !!selectedRecord;

    const loadData = useCallback(async () => {
        setLoading(true);
        try {
            const [rRes, coRes, caRes] = await Promise.all([
                api.records.list({ page, limit: 10, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) }),
                api.companies.list(),
                api.categories.list(),
            ]);
            setRecords(rRes.data.records);
            setTotalPages(rRes.data.pagination.totalPages);
            setTotal(rRes.data.pagination.total);
            setCompanies(coRes.data.companies);
            setCategories(caRes.data.categories);
        } finally { setLoading(false); }
    }, [page, filters]);

    useEffect(() => { loadData(); }, [loadData]);

    // Keep selectedRecord synced with latest data
    useEffect(() => {
        if (selectedRecord) {
            const updated = records.find(r => r.id === selectedRecord.id);
            if (updated) { setSelectedRecord(updated); setRenderedRecord(updated); }
            else { setSelectedRecord(null); setRenderedRecord(null); }
        }
    }, [records]); // eslint-disable-line react-hooks/exhaustive-deps

    // Animate detail panel in after opening
    useEffect(() => {
        if (selectedRecord) {
            setRenderedRecord(selectedRecord);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => setDetailVisible(true));
            });
        }
    }, [selectedRecord]);

    const setFilter = (k: keyof typeof filters) => (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(f => ({ ...f, [k]: e.target.value }));
        setPage(1);
    };

    const handleCloseDetail = () => {
        // Both happen at the same time — exact reverse of open:
        // Panel slides out to right + list expands back to full width simultaneously
        setDetailVisible(false);
        setIsClosing(true);
        setSelectedRecord(null); // list starts expanding immediately
        // After slide-out animation completes, unmount the panel
        setTimeout(() => {
            setRenderedRecord(null);
            setIsClosing(false);
        }, 500);
    };

    const handleSelectRecord = (record: JobRecord) => {
        if (isClosing) return;
        if (selectedRecord?.id === record.id) {
            handleCloseDetail();
        } else {
            setSelectedRecord(record);
        }
    };

    return (
        <div className="animate-in fade-in duration-700 h-[calc(100vh-4rem)]">

            {/* ═══════════════════════════════════════════════════════════════════
                 LARGE SCREENS: Master-Detail Side-by-Side
               ═══════════════════════════════════════════════════════════════════ */}
            <div
                className="hidden lg:flex h-full gap-8"
                style={{
                    transition: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
            >
                {/* Left: Record List (Master) — uses flex-basis for smooth transition */}
                <div
                    className="flex flex-col gap-4 min-w-0 shrink-0"
                    style={{
                        width: showNarrowList ? '340px' : '100%',
                        transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                >
                    {/* Header — Always visible */}
                    <div className="px-2 mb-2">
                        <div className="flex items-center gap-3 mb-4">
                            <h2 className="text-lg font-semibold text-white/90 tracking-wide">Active Records</h2>
                            <span className="text-xs font-mono text-slate-300 bg-slate-400/10 px-2.5 py-1 rounded-lg border border-slate-400/30">
                                {total} {total !== 1 ? 'Items' : 'Item'}
                            </span>
                        </div>

                        {/* Filters — always below the heading */}
                        <div className="flex items-center gap-2 flex-wrap">
                            <Filter size={12} className="text-white/30" />
                            <select value={filters.status} onChange={setFilter('status')} className={selectClass}>
                                <option value="" className="bg-[#05050a] text-white/40">All statuses</option>
                                {STATUSES.map(s => <option key={s} value={s} className="bg-[#05050a] text-white">{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
                            </select>
                            {!showNarrowList && (
                                <>
                                    <select value={filters.companyId} onChange={setFilter('companyId')} className={selectClass}>
                                        <option value="" className="bg-[#05050a] text-white/40">All companies</option>
                                        {companies.map(c => <option key={c.id} value={c.id} className="bg-[#05050a] text-white">{c.name}</option>)}
                                    </select>
                                    <select value={filters.categoryId} onChange={setFilter('categoryId')} className={selectClass}>
                                        <option value="" className="bg-[#05050a] text-white/40">All categories</option>
                                        {categories.map(c => <option key={c.id} value={c.id} className="bg-[#05050a] text-white">{c.name}</option>)}
                                    </select>
                                </>
                            )}
                        </div>
                    </div>

                    {/* List */}
                    <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                        {loading ? (
                            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-400" size={24} /></div>
                        ) : records.length === 0 ? (
                            <div className="text-center py-16 text-white/30 text-sm">No records found.</div>
                        ) : (
                            records.map(r => (
                                <RecordCard
                                    key={r.id}
                                    record={r}
                                    isSelected={selectedRecord?.id === r.id}
                                    onClick={() => handleSelectRecord(r)}
                                    onDeleted={loadData}
                                />
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex items-center justify-center gap-4 py-4">
                            <GlassButton onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="!py-2 !px-4 text-xs">← Prev</GlassButton>
                            <span className="text-xs text-white/40 font-mono">{page} / {totalPages}</span>
                            <GlassButton onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="!py-2 !px-4 text-xs">Next →</GlassButton>
                        </div>
                    )}
                </div>

                {/* Right: Detail Panel — slides in/out from right */}
                {renderedRecord && (
                    <div
                        className="flex-1 min-w-0 h-full"
                        style={{
                            opacity: (isClosing || detailVisible) ? 1 : 0,
                            transform: detailVisible ? 'translateX(0)' : 'translateX(40px)',
                            transition: isClosing
                                ? 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
                                : 'opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                    >
                        <RecordDetailView
                            record={renderedRecord}
                            onClose={handleCloseDetail}
                            onUpdated={loadData}
                        />
                    </div>
                )}
            </div>

            {/* ═══════════════════════════════════════════════════════════════════
                 SMALL SCREENS: Expandable list fallback
               ═══════════════════════════════════════════════════════════════════ */}
            <div className="lg:hidden">
                <div className="flex flex-col gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-white tracking-tight">Active Records</h1>
                        <span className="text-xs font-mono text-slate-300 bg-slate-400/10 px-2.5 py-1 rounded-lg border border-slate-400/30">
                            {total} {total !== 1 ? 'items' : 'item'}
                        </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <Filter size={12} className="text-white/30" />
                        <select value={filters.status} onChange={setFilter('status')} className={selectClass}>
                            <option value="" className="bg-[#05050a] text-white/40">All statuses</option>
                            {STATUSES.map(s => <option key={s} value={s} className="bg-[#05050a] text-white">{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20"><Loader2 className="animate-spin text-slate-400" size={24} /></div>
                ) : records.length === 0 ? (
                    <GlassPanel className="p-16 text-center">
                        <p className="text-white/40 text-sm">No records found.</p>
                    </GlassPanel>
                ) : (
                    <div className="space-y-4">
                        {records.map(r => <ExpandableRecordRow key={r.id} record={r} onDeleted={loadData} onUpdated={loadData} />)}
                    </div>
                )}

                {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-4 mt-8">
                        <GlassButton onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="!py-2.5 !px-5 text-xs">← Prev</GlassButton>
                        <span className="text-xs text-white/40 font-mono">{page} / {totalPages}</span>
                        <GlassButton onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="!py-2.5 !px-5 text-xs">Next →</GlassButton>
                    </div>
                )}
            </div>
        </div>
    );
}
