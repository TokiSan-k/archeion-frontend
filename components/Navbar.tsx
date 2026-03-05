'use client';

import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LogOut, Briefcase, LayoutGrid, Plus, User, MoreHorizontal } from 'lucide-react';

const NAV_ITEMS = [
    { href: '/', id: 'add', icon: Plus, label: 'New Record' },
    { href: '/records', id: 'records', icon: LayoutGrid, label: 'All Records' },
    { href: '/profile', id: 'profile', icon: User, label: 'Profile Settings' },
];

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { logout } = useAuth();

    const handleLogout = async () => {
        await logout();
        router.push('/info');
    };

    return (
        <>
            {/* Desktop: Floating Spatial Dock */}
            <nav className="relative z-50 hidden lg:flex flex-col items-center py-8 px-6 h-screen">
                <div className="h-full w-20 flex flex-col items-center py-8 gap-8 rounded-full bg-white/[0.01] backdrop-blur-[60px] border border-white/[0.08] shadow-[0_8px_32px_0_rgba(0,0,0,0.5)]">

                    {/* Logo */}
                    <Link href="/" className="w-12 h-12 rounded-full bg-gradient-to-br from-white to-white/60 p-[1px] shadow-[0_0_20px_rgba(255,255,255,0.2)] cursor-pointer block">
                        <div className="w-full h-full rounded-full bg-[#0a0a0f] flex items-center justify-center">
                            <Briefcase className="w-5 h-5 text-white" strokeWidth={2.5} />
                        </div>
                    </Link>

                    <div className="w-10 h-px bg-white/10 my-2" />

                    {/* Nav Items */}
                    <div className="flex-1 flex flex-col gap-6 w-full items-center">
                        {NAV_ITEMS.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.id}
                                    href={item.href}
                                    className="relative group p-3 rounded-2xl transition-all duration-300"
                                >
                                    {isActive && (
                                        <div className="absolute inset-0 bg-white/10 rounded-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.2)]" />
                                    )}
                                    <item.icon
                                        className={`relative z-10 w-6 h-6 transition-colors ${isActive ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : 'text-white/40 group-hover:text-white/80'}`}
                                        strokeWidth={isActive ? 2.5 : 2}
                                    />

                                    {/* Tooltip */}
                                    <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/10 text-sm font-medium opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl">
                                        {item.label}
                                    </div>
                                </Link>
                            );
                        })}
                    </div>

                    {/* Logout at bottom */}
                    <div className="w-10 h-px bg-white/10 my-2" />
                    <button
                        onClick={handleLogout}
                        className="relative group p-3 rounded-2xl transition-all duration-300"
                        title="Sign Out"
                    >
                        <LogOut
                            className="relative z-10 w-5 h-5 text-white/30 group-hover:text-red-400 transition-colors"
                            strokeWidth={2}
                        />
                        <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 px-3 py-1.5 rounded-lg bg-white/10 backdrop-blur-md border border-white/10 text-sm font-medium opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-xl">
                            Sign Out
                        </div>
                    </button>
                </div>
            </nav>

            {/* Mobile: Horizontal Header */}
            <div className="lg:hidden fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 py-3 bg-[#030305]/80 backdrop-blur-xl border-b border-white/[0.08]">
                <div className="flex items-center gap-3">
                    <Briefcase className="w-5 h-5 text-white" />
                    <span className="font-bold text-lg tracking-tight text-white">ARCHEION</span>
                </div>
                <div className="flex items-center gap-2">
                    {NAV_ITEMS.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.id}
                                href={item.href}
                                className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-white/40'}`}
                            >
                                <item.icon className="w-5 h-5" />
                            </Link>
                        );
                    })}
                    <button
                        onClick={handleLogout}
                        className="p-2 rounded-xl text-white/40 hover:text-red-400 transition-colors"
                    >
                        <LogOut className="w-5 h-5" />
                    </button>
                </div>
            </div>
        </>
    );
}
