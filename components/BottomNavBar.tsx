import React from 'react';
import type { Tab } from '../App';

interface BottomNavBarProps {
    activeTab: Tab;
    setActiveTab: (tab: Tab) => void;
    navItems: { id: Tab; label: string; icon: React.ReactNode }[];
}

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, setActiveTab, navItems }) => {
    return (
        <nav className="fixed bottom-0 left-0 right-0 bg-[var(--color-bg-header)]/80 backdrop-blur-lg border-t border-[var(--color-border-primary)] md:hidden z-40">
            <div className="flex justify-around items-center h-16">
                {navItems.map(item => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`flex flex-col items-center justify-center gap-1 w-full h-full transition-colors duration-200 relative ${
                            activeTab === item.id ? 'text-[var(--color-accent-primary)]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                        }`}
                        aria-label={item.label}
                    >
                         {activeTab === item.id && <div className="absolute top-0 h-0.5 w-10 bg-[var(--color-accent-primary)] rounded-full"></div>}
                        {item.icon}
                        <span className="text-[10px] font-medium">{item.label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
};

export default BottomNavBar;