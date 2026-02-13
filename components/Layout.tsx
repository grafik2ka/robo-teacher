
import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { authService } from '../services/authService';
import { configService } from '../services/configService';

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  noScroll?: boolean;
}

const MiniHeroIcon = () => (
    <svg viewBox="0 0 100 100" className="w-6 h-6 overflow-visible">
        <defs>
            <radialGradient id="miniCore" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="1" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
            </radialGradient>
        </defs>
        <g strokeWidth="0.8" opacity="0.8" className="animate-[spin_20s_linear_infinite] origin-center">
            <g stroke="#22d3ee">
                <line x1="50" y1="20" x2="50" y2="80" />
                <line x1="20" y1="50" x2="80" y2="50" />
                <line x1="50" y1="12" x2="50" y2="20" />
                <line x1="50" y1="88" x2="50" y2="80" />
                <line x1="12" y1="50" x2="20" y2="50" />
                <line x1="88" y1="50" x2="80" y2="50" />
            </g>
            <g stroke="#c084fc">
                <line x1="28" y1="28" x2="72" y2="72" />
                <line x1="28" y1="72" x2="72" y2="28" />
            </g>
            <circle cx="50" cy="12" r="1.5" fill="#a5f3fc" />
            <circle cx="50" cy="88" r="1.5" fill="#a5f3fc" />
            <circle cx="12" cy="50" r="1.5" fill="#a5f3fc" />
            <circle cx="88" cy="50" r="1.5" fill="#a5f3fc" />
            <circle cx="28" cy="28" r="1.5" fill="#d8b4fe" />
            <circle cx="72" cy="72" r="1.5" fill="#d8b4fe" />
            <circle cx="28" cy="72" r="1.5" fill="#d8b4fe" />
            <circle cx="72" cy="28" r="1.5" fill="#d8b4fe" />
        </g>
        <circle cx="50" cy="50" r="20" fill="#0f172a" stroke="#22d3ee" strokeWidth="1.5" />
        <text x="50" y="55" dominantBaseline="middle" textAnchor="middle" fontFamily="sans-serif" fontWeight="900" fontSize="18" fill="#fff" className="animate-pulse" style={{ letterSpacing: '-1px' }}>AI</text>
    </svg>
);

const BrandLogo = () => {
  const [config, setConfig] = useState(configService.getConfig());
  const appName = config.appName === 'AI KOÇ' ? 'SINAV KOÇU' : config.appName;
  const parts = appName.trim().split(' ');
  const prefix = parts.length > 1 ? parts.slice(0, -1).join(' ') : appName;
  const suffix = parts.length > 1 ? parts[parts.length - 1] : '';

  useEffect(() => {
      const handleConfigChange = () => setConfig(configService.getConfig());
      window.addEventListener('app-config-changed', handleConfigChange);
      return () => window.removeEventListener('app-config-changed', handleConfigChange);
  }, []);

  return (
    <div className="flex items-center gap-2 select-none">
      <div className="h-8 w-8 shrink-0 flex items-center justify-center">
        {config.appLogo ? (
            <img src={config.appLogo} alt="Logo" className="w-full h-full object-contain rounded-full" />
        ) : (
            <MiniHeroIcon />
        )}
      </div>
      <div className="flex items-baseline gap-1">
          <h1 className="font-black text-base tracking-tighter text-slate-800 dark:text-white leading-none">{prefix}</h1>
          <h1 className="font-black text-base tracking-tighter text-cyan-600 dark:text-cyan-400 leading-none">{suffix}</h1>
      </div>
    </div>
  );
};

const Layout: React.FC<LayoutProps> = ({ children, title, subtitle, noScroll = false }) => {
  const [isDark, setIsDark] = useState(false);
  const [schoolLogo, setSchoolLogo] = useState<string | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const currentUser = authService.getCurrentUser();
    if (currentUser && currentUser.role === 'student' && currentUser.schoolId) {
        const school = authService.getSchoolById(currentUser.schoolId);
        if (school && school.logo) setSchoolLogo(school.logo);
    }
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    if (html.classList.contains('dark')) {
        html.classList.remove('dark');
        localStorage.setItem('theme', 'light');
        setIsDark(false);
    } else {
        html.classList.add('dark');
        localStorage.setItem('theme', 'dark');
        setIsDark(true);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 transition-colors duration-300 relative overflow-hidden">
      {schoolLogo && (
          <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03] grayscale flex items-center justify-center" style={{ backgroundImage: `url(${schoolLogo})`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: '40%', filter: 'blur(1px)' }}></div>
      )}

      <header className="shrink-0 px-4 py-2 pt-safe z-20 bg-white/80 dark:bg-slate-900/90 backdrop-blur-lg border-b border-slate-100 dark:border-slate-800/50">
        <div className="flex items-center justify-between max-w-7xl mx-auto w-full h-10">
            <BrandLogo />
            {title && (
               <div className="text-center flex-1 mx-4 hidden sm:block">
                 <h1 className="text-xs font-bold text-slate-800 dark:text-slate-100 tracking-tight uppercase">{title}</h1>
               </div>
            )}
            <button onClick={toggleTheme} className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 border border-slate-100 dark:border-slate-700">
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
        </div>
      </header>
      
      <main className={`flex-1 relative w-full z-10 ${noScroll ? 'overflow-hidden' : 'overflow-y-auto no-scrollbar'}`}>
        <div className="max-w-7xl mx-auto w-full h-full flex flex-col">
            {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
