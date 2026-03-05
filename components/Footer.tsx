'use client';

import Link from 'next/link';

export default function Footer() {
    return (
        <footer className="relative z-10 mt-16 pb-6 pt-8 border-t border-white/[0.06]">
            <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs text-white/30">
                    © {new Date().getFullYear()} Khush Santoki. All rights reserved.
                </p>
                <div className="flex items-center gap-6">
                    <Link href="/info" className="text-xs text-white/30 hover:text-white/60 transition-colors">
                        About
                    </Link>
                </div>
            </div>
        </footer>
    );
}
