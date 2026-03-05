'use client';

import React from 'react';

interface GlassPanelProps {
    children: React.ReactNode;
    className?: string;
    glowColor?: string;
}

export default function GlassPanel({ children, className = '', glowColor = '' }: GlassPanelProps) {
    return (
        <div className={`
            relative overflow-hidden rounded-[2rem]
            bg-white/[0.02] backdrop-blur-[50px]
            border border-white/[0.08]
            shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]
            transition-all duration-500
            ${className}
        `}>
            {/* 3D Bevel / Edge Highlight */}
            <div className="absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-white/[0.06] pointer-events-none" />

            {/* Ambient Inner Glow */}
            {glowColor && (
                <div className={`absolute -inset-20 opacity-20 blur-3xl pointer-events-none transition-all duration-700 ${glowColor}`} />
            )}

            <div className="relative z-10 h-full">
                {children}
            </div>
        </div>
    );
}
