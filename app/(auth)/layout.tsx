import { AuthProvider } from '@/context/AuthContext';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <div className="min-h-screen bg-[#030305] flex items-center justify-center px-4 relative overflow-hidden">
                {/* Ambient Background */}
                <div className="spatial-bg" />

                <div className="w-full max-w-sm relative z-10">
                    {/* Logo */}
                    <div className="text-center mb-8">
                        <span className="text-2xl font-bold text-white tracking-tight">Archeion</span>
                        <p className="text-xs text-white/40 mt-1">Job Application Tracker</p>
                    </div>
                    {children}
                </div>
            </div>
        </AuthProvider>
    );
}
