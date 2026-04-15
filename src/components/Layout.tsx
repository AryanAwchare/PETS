import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Scan, 
  History, 
  AlertCircle, 
  Settings, 
  Bell, 
  Search,
  Menu,
  X,
  PawPrint,
  Maximize2,
  Moon,
  Sun,
  FileText
} from 'lucide-react';

import { cn } from '../lib/utils';
import { LimelightNav } from './ui/limelight-nav';
import { ShaderBackground } from './ui/ShaderBackground';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('paws_check_theme');
      if (saved) return saved === 'dark';
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('paws_check_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleDarkMode = () => setIsDark(prev => !prev);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'scan', label: 'AI Scan', icon: Scan },
    { id: 'compare', label: 'Compare', icon: Maximize2 },
    { id: 'journal', label: 'Journal', icon: History },
    { id: 'history', label: 'Records', icon: PawPrint },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'emergency', label: 'Emergency', icon: AlertCircle, color: 'text-red-500' },
    { id: 'profile', label: 'Profile', icon: Settings },
  ];


  const limelightItems = navItems.map(item => ({
    id: item.id,
    icon: <item.icon />,
    label: item.label,
    onClick: () => setActiveTab(item.id)
  }));

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-[#E4E3E0]/80 backdrop-blur-md border-bottom border-[#141414]/10 z-50 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="size-10 bg-[#141414] text-[#E4E3E0] rounded-lg flex items-center justify-center">
            <PawPrint size={24} />
          </div>
          <h1 className="text-xl font-black tracking-tighter uppercase">Paws-Check</h1>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#141414]/40" size={16} />
            <input 
              type="text" 
              placeholder="Search records..." 
              className="bg-[#141414]/5 border-none rounded-full pl-10 pr-4 py-1.5 text-sm focus:ring-1 focus:ring-[#141414]/20 w-64"
            />
          </div>
          <div className="flex items-center gap-4">
            {/* Dark Mode Toggle */}
            <button 
              onClick={toggleDarkMode}
              className="p-2 hover:bg-[#141414]/5 rounded-full transition-all duration-300 relative group"
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              <div className="relative size-5 overflow-hidden">
                <Sun 
                  size={20} 
                  className={cn(
                    "absolute inset-0 transition-all duration-500",
                    isDark ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-0 opacity-0"
                  )}
                />
                <Moon 
                  size={20} 
                  className={cn(
                    "absolute inset-0 transition-all duration-500",
                    isDark ? "-rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
                  )}
                />
              </div>
            </button>
            <button className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border-2 border-[#E4E3E0]"></span>
            </button>
            <button className="p-2 hover:bg-[#141414]/5 rounded-full transition-colors">
              <Settings size={20} />
            </button>
            <button 
              onClick={() => setActiveTab('profile')}
              className="size-10 rounded-full bg-[#141414]/10 border border-[#141414]/20 overflow-hidden hover:scale-105 transition-transform"
            >
              <img 
                src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" 
                alt="User" 
                className="w-full h-full object-cover"
              />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 md:hidden dark:hidden">
          {/* Mobile Dark Mode Toggle */}
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-[#141414]/5 transition-colors"
          >
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button 
            className="p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        
        {/* Mobile Dark Mode Toggle (When Menu is Hidden) */}
        <div className="hidden dark:flex items-center gap-2 md:hidden">
          <button 
            onClick={toggleDarkMode}
            className="p-2 rounded-full hover:bg-[#141414]/5 transition-colors"
          >
            <Sun size={20} />
          </button>
        </div>
      </header>

      {/* Sidebar (Desktop) */}
      <aside className="fixed left-0 top-16 bottom-0 w-64 bg-[#E4E3E0] border-right border-[#141414]/10 hidden md:flex dark:hidden flex-col p-6">
        <nav className="space-y-2 flex-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 group",
                activeTab === item.id 
                  ? "bg-[#141414] text-[#E4E3E0]" 
                  : "hover:bg-[#141414]/5 text-[#141414]/60 hover:text-[#141414]"
              )}
            >
              <item.icon size={20} className={cn(activeTab !== item.id && item.color)} />
              <span className="font-bold text-sm uppercase tracking-wider">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 bg-[#141414]/5 rounded-2xl border border-[#141414]/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="size-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-600">
              <AlertCircle size={16} />
            </div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#141414]/40">System Status</span>
          </div>
          <p className="text-xs font-bold">AI Engine: Online</p>
          <p className="text-[10px] text-[#141414]/60 mt-1">v2.5.0-flash-native</p>
        </div>
      </aside>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#E4E3E0] pt-20 px-6 md:hidden">
          <nav className="space-y-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all",
                  activeTab === item.id 
                    ? "bg-[#141414] text-[#E4E3E0]" 
                    : "bg-[#141414]/5 text-[#141414]/60"
                )}
              >
                <item.icon size={24} />
                <span className="font-black text-lg uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="md:ml-64 dark:md:ml-0 pt-16 min-h-screen pb-32">
        <div className="max-w-6xl mx-auto p-6 md:p-10">
          {children}
        </div>
      </main>

      {/* Floating Dark Mode Nav (Desktop & Mobile) */}
      <div className="fixed bottom-6 w-full px-4 z-50 hidden dark:flex justify-center pointer-events-none">
        <div className="pointer-events-auto max-w-full overflow-x-auto no-scrollbar pb-4 pt-2">
          <LimelightNav 
            items={limelightItems} 
            activeIndex={navItems.findIndex(i => i.id === activeTab)} 
            onTabChange={(idx) => setActiveTab(navItems[idx].id)} 
          />
        </div>
      </div>
      
      {/* Animated Shader Background Layer (Dark Mode Exclusive) */}
      {isDark && <ShaderBackground />}
    </div>
  );
}
