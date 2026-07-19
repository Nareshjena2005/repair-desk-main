import React, { useState } from 'react';
import { Menu, Sun, Moon, Bell } from 'lucide-react';
import Sidebar from './Sidebar';
import { useTheme } from '../../context/ThemeContext';

const DashboardLayout = ({ title, subtitle, children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex bg-cream dark:bg-[#1E1A16]">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 px-5 lg:px-8 py-4 glass border-b border-black/5 dark:border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <button className="lg:hidden p-2 rounded-lg hover:bg-black/5 dark:hover:bg-white/10" onClick={() => setMobileOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg lg:text-xl font-display font-semibold truncate">{title}</h1>
              {subtitle && <p className="text-xs lg:text-sm text-dark/50 dark:text-cream/50 truncate">{subtitle}</p>}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
              <Bell className="w-4.5 h-4.5" />
            </button>
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/10">
              {theme === 'light' ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
            </button>
          </div>
        </header>

        <main className="p-5 lg:p-8">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
