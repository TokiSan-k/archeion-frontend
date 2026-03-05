'use client';

import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface GlassButtonProps {
    children: React.ReactNode;
    primary?: boolean;
    className?: string;
    icon?: LucideIcon;
    onClick?: () => void;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
}

export default function GlassButton({
    children,
    primary = false,
    className = '',
    icon: Icon,
    onClick,
    type = 'button',
    disabled = false,
}: GlassButtonProps) {
    return (
        <button
            type={type}
            onClick={onClick}
            disabled={disabled}
            className={`
                group relative flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl
                font-medium text-sm transition-all duration-300 ease-out overflow-hidden
                disabled:opacity-50 disabled:cursor-not-allowed
                ${primary
                    ? 'bg-gradient-to-r from-slate-100 to-sky-100 text-slate-900 shadow-[0_0_20px_rgba(226,232,240,0.2)] hover:shadow-[0_0_30px_rgba(226,232,240,0.4)] font-bold border-none'
                    : 'text-white/70 hover:text-white bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] hover:border-slate-500/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]'
                }
                ${className}
            `}
        >
            <span className="relative z-10 flex items-center gap-2">
                {Icon && <Icon className={`w-4 h-4 ${primary ? 'text-slate-900' : 'text-white/50 group-hover:text-white'}`} />}
                {children}
            </span>
        </button>
    );
}
