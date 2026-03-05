import { Status } from '@/lib/api';

const config: Record<Status, { label: string; className: string }> = {
    APPLIED: { label: 'Applied', className: 'bg-slate-400/10 border border-slate-400/30 text-slate-300' },
    SCREENING: { label: 'Screening', className: 'bg-amber-400/10 border border-amber-400/30 text-amber-300' },
    INTERVIEW: { label: 'Interview', className: 'bg-sky-400/10 border border-sky-400/30 text-sky-300' },
    OFFER: { label: 'Offer', className: 'bg-emerald-400/10 border border-emerald-400/30 text-emerald-300' },
    REJECTED: { label: 'Rejected', className: 'bg-red-400/10 border border-red-400/30 text-red-300' },
    WITHDRAWN: { label: 'Withdrawn', className: 'bg-white/[0.05] border border-white/[0.1] text-white/40' },
};

export default function StatusBadge({ status }: { status: Status }) {
    const { label, className } = config[status] ?? config['APPLIED'];
    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase shrink-0 ${className}`}>
            {label}
        </span>
    );
}
