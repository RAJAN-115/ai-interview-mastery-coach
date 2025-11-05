import React from 'react';
import { ChevronsLeft, ChevronsRight } from 'lucide-react';
import type { Tab } from '../App';

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  isCollapsed: boolean;
  setIsCollapsed: (isCollapsed: boolean) => void;
  navItems: { id: Tab; label: string; icon: React.ReactNode }[];
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isCollapsed, setIsCollapsed, navItems }) => {
  return (
    <aside
      className={`hidden md:flex fixed top-0 left-0 h-full bg-[var(--color-bg-card)] border-r border-[var(--color-border-primary)] flex-col z-30 transition-all duration-300 ${
        isCollapsed ? 'w-[72px]' : 'w-[250px]'
      }`}
    >
      <div className="flex items-center h-[73px] border-b border-[var(--color-border-primary)] px-4">
        <div
          className={`flex items-center gap-2 transition-opacity duration-300 ${
            isCollapsed ? 'opacity-0' : 'opacity-100'
          }`}
        >
          <span className="w-8 h-8 bg-gradient-to-r from-[var(--color-accent-primary)] to-[var(--color-accent-secondary)] rounded-lg flex-shrink-0"></span>
          <h1 className="text-lg font-bold tracking-tight whitespace-nowrap">
            AI Mastery Coach
          </h1>
        </div>
      </div>

      <nav className="flex-grow p-2 space-y-1">
        {navItems.map(item => (
          <button
            key={item.id}
            id={`${item.id}-tab`}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-4 p-3 rounded-lg transition-all duration-200 ease-in-out group relative ${
              activeTab === item.id
                ? 'bg-[var(--color-bg-hover)] text-[var(--color-accent-primary)]'
                : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {activeTab === item.id && <div className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 bg-[var(--color-accent-primary)] rounded-r-full"></div>}
            {item.icon}
            <span
              className={`whitespace-nowrap transition-opacity duration-300 ${
                isCollapsed ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {item.label}
            </span>

            {isCollapsed && (
              <span className="absolute left-full ml-4 w-auto p-2 min-w-max rounded-md shadow-md text-white bg-gray-800 text-xs font-bold transition-all duration-100 scale-0 origin-left group-hover:scale-100 z-50">
                {item.label}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-2 border-t border-[var(--color-border-primary)]">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center gap-4 p-3 rounded-lg text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)] hover:text-[var(--color-text-primary)] transition-colors duration-200"
        >
          {isCollapsed ? <ChevronsRight size={22}/> : <ChevronsLeft size={22} />}
          <span
              className={`whitespace-nowrap transition-opacity duration-300 ${
                isCollapsed ? 'opacity-0' : 'opacity-100'
              }`}
            >
             Collapse
            </span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;