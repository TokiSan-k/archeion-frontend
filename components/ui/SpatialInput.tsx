'use client';

import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface SpatialInputProps {
    label: string;
    icon?: LucideIcon;
    required?: boolean;
    type?: 'text' | 'email' | 'url' | 'password' | 'select' | 'textarea';
    placeholder?: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
    options?: { value: string; label: string }[];
    className?: string;
    fullWidth?: boolean;
    children?: React.ReactNode;
    autoComplete?: string;
    minLength?: number;
    rows?: number;
    name?: string;
    /** Render a suffix element inside the input container (e.g. eye toggle) */
    suffix?: React.ReactNode;
}

const baseInputClass =
    'w-full bg-black/20 hover:bg-black/40 border border-white/[0.05] group-hover:border-slate-500/30 rounded-2xl px-5 py-3.5 text-sm text-white/90 placeholder:text-white/20 focus:outline-none focus:border-slate-400/50 focus:bg-white/[0.02] transition-all shadow-[inset_0_2px_10px_rgba(0,0,0,0.2)]';

export default function SpatialInput({
    label,
    icon: Icon,
    required,
    type = 'text',
    placeholder,
    value,
    onChange,
    options,
    className = '',
    fullWidth = false,
    children,
    autoComplete,
    minLength,
    rows = 3,
    name,
    suffix,
}: SpatialInputProps) {
    return (
        <div className={`flex flex-col gap-2 ${fullWidth ? 'col-span-full' : ''} ${className}`}>
            <label className="text-[10px] font-bold text-white/50 uppercase tracking-[0.2em] flex items-center gap-2 pl-1">
                {Icon && <Icon className="w-3 h-3 text-slate-400/70" />}
                {label} {required && <span className="text-slate-400">*</span>}
            </label>
            <div className="relative group">
                {type === 'select' ? (
                    <select
                        value={value}
                        onChange={onChange}
                        required={required}
                        name={name}
                        className={`${baseInputClass} appearance-none`}
                    >
                        <option value="" className="bg-[#05050a] text-white/40">{placeholder}</option>
                        {options?.map(opt => (
                            <option key={opt.value} value={opt.value} className="bg-[#05050a] text-white">{opt.label}</option>
                        ))}
                        {children}
                    </select>
                ) : type === 'textarea' ? (
                    <textarea
                        placeholder={placeholder}
                        value={value}
                        onChange={onChange}
                        rows={rows}
                        name={name}
                        className={`${baseInputClass} resize-none`}
                    />
                ) : (
                    <div className="relative">
                        <input
                            type={type}
                            placeholder={placeholder}
                            value={value}
                            onChange={onChange}
                            required={required}
                            autoComplete={autoComplete}
                            minLength={minLength}
                            name={name}
                            className={`${baseInputClass} ${suffix ? 'pr-12' : ''}`}
                        />
                        {suffix && (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2">
                                {suffix}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
