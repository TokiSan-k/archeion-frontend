import Link from 'next/link';
import { Briefcase } from 'lucide-react';

export default function InfoPage() {
    return (
        <div className="min-h-screen bg-[#030305] text-white relative overflow-hidden">
            {/* Ambient Background */}
            <div className="spatial-bg" />

            {/* Top bar */}
            <header className="relative z-10 border-b border-white/[0.08] px-6 h-14 flex items-center justify-between backdrop-blur-xl">
                <div className="flex items-center gap-3">
                    <Briefcase className="w-5 h-5 text-white" strokeWidth={2.5} />
                    <span className="font-bold text-lg tracking-tight text-white">ARCHEION</span>
                </div>
                <div className="flex items-center gap-3">
                    <Link href="/login" className="text-sm text-white/50 hover:text-white transition-colors">
                        Sign in
                    </Link>
                    <Link
                        href="/register"
                        className="px-5 py-2 bg-gradient-to-r from-slate-100 to-sky-100 text-slate-900 text-sm font-bold rounded-2xl shadow-[0_0_20px_rgba(226,232,240,0.2)] hover:shadow-[0_0_30px_rgba(226,232,240,0.4)] transition-all"
                    >
                        Get started
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <main className="relative z-10 max-w-3xl mx-auto px-6 pt-24 pb-16">
                <div className="inline-flex items-center gap-2 bg-white/[0.05] border border-white/[0.1] text-white/60 text-xs font-bold uppercase tracking-widest px-4 py-2 rounded-2xl mb-8 backdrop-blur-xl">
                    <Briefcase className="w-3.5 h-3.5" />
                    Job Application Tracker
                </div>
                <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-white leading-none mb-6">
                    Track every<br />application.
                </h1>
                <p className="text-lg text-white/40 max-w-xl mb-10 leading-relaxed font-light">
                    Stop losing track of where you applied. Archeion keeps all your job applications organized. company, status, resume used, referral, notes everything in one place.
                </p>
                <div className="flex items-center gap-4">
                    <Link
                        href="/register"
                        className="px-8 py-4 bg-gradient-to-r from-slate-100 to-sky-100 text-slate-900 font-bold rounded-2xl shadow-[0_0_20px_rgba(226,232,240,0.2)] hover:shadow-[0_0_30px_rgba(226,232,240,0.4)] transition-all text-sm"
                    >
                        Start tracking →
                    </Link>
                    <Link href="/login" className="text-sm text-white/40 hover:text-white transition-colors underline underline-offset-2">
                        Sign in
                    </Link>
                </div>

                {/* Feature grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-20">
                    {[
                        { label: 'Unique Job IDs', desc: 'Assign your own identifier to every application for easy reference.' },
                        { label: 'Resume tracking', desc: 'Attach the exact resume you sent. Review it anytime.' },
                        { label: 'Status pipeline', desc: 'Move applications through Applied → Interview → Offer in one tap.' },
                    ].map(f => (
                        <div key={f.label} className="relative group overflow-hidden rounded-[2rem] bg-white/[0.02] backdrop-blur-[50px] border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] p-6 transition-all duration-300 hover:bg-white/[0.04] hover:border-white/[0.12]">
                            <div className="absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-white/[0.06] pointer-events-none" />
                            <div className="relative z-10">
                                <div className="w-2 h-2 rounded-full bg-slate-400 shadow-[0_0_8px_rgba(148,163,184,0.5)] mb-4" />
                                <p className="text-sm font-bold text-white mb-2">{f.label}</p>
                                <p className="text-xs text-white/40 leading-relaxed">{f.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Disclaimer */}
                <div className="mt-16 p-6 rounded-[2rem] bg-white/[0.02] backdrop-blur-[50px] border border-white/[0.08]">
                    <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-amber-400/70 shadow-[0_0_8px_rgba(251,191,36,0.5)] mt-1.5 shrink-0" />
                        <div>
                            <p className="text-sm font-bold text-white/80 mb-2">Important Notice</p>
                            <p className="text-xs text-white/40 leading-relaxed">
                                Archeion is an independent project built for personal use and made available as-is.
                                There are no guarantees of uptime, data availability, or continued service.
                                The application may go offline, be discontinued, or experience data loss at any time without prior notice.
                                By using this service, you acknowledge and accept these conditions.
                            </p>
                            <p className="text-xs text-white/40 leading-relaxed mt-4">This is a tool created for personal use and hope others use it for the same purpose.
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/[0.06] px-6 py-6">
                <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-white/30">
                        © {new Date().getFullYear()} Khush Santoki. All rights reserved.
                    </p>
                    <div className="flex items-center gap-6">
                        <a href="/privacy" className="text-xs text-white/30 hover:text-white/60 transition-colors">
                            Privacy Policy
                        </a>
                        <a href="/terms" className="text-xs text-white/30 hover:text-white/60 transition-colors">
                            Terms of Service
                        </a>
                    </div>
                </div>
            </footer>
        </div>
    );
}
