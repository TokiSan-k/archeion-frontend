'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

function AppGuard({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) router.push('/info');
    }, [user, loading, router]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col gap-4 items-center justify-center bg-[#030305]">
                <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                <div className="text-slate-400 text-sm animate-pulse tracking-wide">Booting up server. This may take a while, bare with me.</div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#030305] text-white font-sans overflow-hidden selection:bg-slate-500/30 flex relative">
            {/* Deep Space Ambient Background */}
            <div className="spatial-bg" />

            {/* Floating Spatial Dock */}
            <Navbar />

            {/* Main Content Area */}
            <main className="relative z-10 flex-1 h-screen overflow-y-auto custom-scrollbar p-4 lg:p-8 lg:pl-2 pt-8 lg:pt-8">
                {children}
                <Footer />
            </main>
        </div>
    );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <AppGuard>{children}</AppGuard>
        </AuthProvider>
    );
}
