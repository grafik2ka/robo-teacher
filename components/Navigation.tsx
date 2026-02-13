
import React from 'react';
import { Home, MessageCircle, Calendar, BookOpenCheck, History, Sparkles, GraduationCap, ShieldCheck, BookX, School, User, Mic, Layers, LayoutDashboard } from 'lucide-react';
import { UserRole } from '../types';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  userRole?: UserRole; 
}

const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange, userRole }) => {
  
  // Default items for Students (and fallback for others)
  const studentItems = [
    { id: 'dashboard', icon: Home, label: 'Ana Sayfa' },
    { id: 'live-tutor', icon: Mic, label: 'Robo Teacher' },
    { id: 'chat', icon: MessageCircle, label: 'Soru Çöz' },
    { id: 'flashcards', icon: Layers, label: 'Kartlar' },
    { id: 'exams', icon: BookOpenCheck, label: 'Deneme' },
    { id: 'mistake_notebook', icon: BookX, label: 'Hata Defteri' },
    { id: 'planner', icon: Calendar, label: 'Program' },
    { id: 'motivation', icon: Sparkles, label: 'Gelişim' },
    { id: 'profile', icon: User, label: 'Profil' }, 
  ];

  let navItems = studentItems;

  if (userRole === 'school_admin') {
      navItems = [
        { id: 'dashboard', icon: School, label: 'Kurum Paneli' },
        { id: 'profile', icon: User, label: 'Profil' },
      ];
  } else if (userRole === 'teacher') {
      navItems = [
          { id: 'teacher', icon: LayoutDashboard, label: 'Öğretmen Paneli' },
          { id: 'profile', icon: User, label: 'Profil' },
      ];
  } else if (userRole === 'owner') {
      navItems = [
          { id: 'owner_dashboard', icon: ShieldCheck, label: 'Sistem Paneli' },
          { id: 'profile', icon: User, label: 'Profil' },
      ];
  }

  return (
    <nav className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 pb-safe shadow-[0_-5px_20px_rgba(0,0,0,0.03)] z-20 shrink-0">
      <div className={`flex items-center h-16 px-1 overflow-x-auto no-scrollbar gap-0.5 max-w-7xl mx-auto ${navItems.length < 6 ? 'justify-center' : ''}`}>
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className="flex flex-col items-center justify-center h-full space-y-1 transition-all duration-300 group min-w-[62px] flex-1 shrink-0"
            >
              <div className={`p-1.5 rounded-xl transition-all ${
                isActive 
                  ? 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30' 
                  : 'text-slate-400 dark:text-slate-500'
              }`}>
                <item.icon size={18} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span className={`text-[8px] font-bold tracking-tight truncate max-w-[80px] ${
                  isActive ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400 dark:text-slate-600'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default Navigation;
