import React, { useState, useRef, useEffect } from 'react';
import { Paintbrush, Zap, Flame, Wind, Target } from 'lucide-react';

const themes = [
    { name: 'dark-neural', label: 'Dark Neural', icon: <Zap size={16} /> },
    { name: 'fire-dominance', label: 'Fire Dominance', icon: <Flame size={16} /> },
    { name: 'calm-mastery', label: 'Calm Mastery', icon: <Wind size={16} /> },
    { name: 'shadow-stealth', label: 'Shadow Stealth', icon: <Target size={16} /> }
];

const ThemeSwitcher: React.FC<{ theme: string; setTheme: (theme: string) => void; }> = ({ theme, setTheme }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div ref={dropdownRef} className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="text-[var(--color-text-primary)] bg-black/10 hover:bg-black/20 p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-text-primary)]"
                title="Change Theme"
                aria-haspopup="true"
                aria-expanded={isOpen}
            >
                <Paintbrush size={24} />
            </button>
            {isOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[var(--color-bg-card)] text-[var(--color-text-card)] rounded-lg shadow-xl border border-[var(--color-border-primary)] py-1 z-50">
                    {themes.map(t => (
                        <button
                            key={t.name}
                            onClick={() => {
                                setTheme(t.name);
                                setIsOpen(false);
                            }}
                            className={`w-full text-left flex items-center gap-3 px-4 py-2 text-sm hover:bg-[var(--color-bg-hover)] ${theme === t.name ? 'font-bold text-[var(--color-accent-primary)]' : ''}`}
                            role="menuitem"
                        >
                            {t.icon}
                            {t.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ThemeSwitcher;