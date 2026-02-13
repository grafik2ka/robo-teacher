
import React, { useState, useEffect } from 'react';
import { User, ExamType, PlanType } from '../types';
import { authService } from '../services/authService';
import { Crown, School, LogIn, ChevronRight, Sun, Moon, GraduationCap, BookOpen, MapPin, Target, Mail, Phone, AlertCircle, Cpu, Atom, CheckCircle2, KeyRound, Timer, ShieldCheck, Building2, CreditCard, Users, Zap, ShieldAlert } from 'lucide-react';
import UpgradeModal from '../components/UpgradeModal';
import PaymentModal from '../components/PaymentModal';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [mode, setMode] = useState<'welcome' | 'login' | 'register_school' | 'register_pro' | 'admin_login' | 'forgot_password'>('welcome');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  
  // Registration Data
  const [grade, setGrade] = useState('');
  const [city, setCity] = useState('');
  const [target, setTarget] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [studentQuota, setStudentQuota] = useState(50); // Default 50 students for schools

  const [schoolLevel, setSchoolLevel] = useState<'ORTAOKUL' | 'LISE'>('ORTAOKUL');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isDark, setIsDark] = useState(false);

  // Paid Flow States
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null);

  // Updated Pricing constants
  const INDIVIDUAL_PRO_PRICE = 599; 
  const SCHOOL_DISCOUNT_RATE = 0.30; 
  const SCHOOL_PRICE_PER_STUDENT = Math.round(INDIVIDUAL_PRO_PRICE * (1 - SCHOOL_DISCOUNT_RATE)); 

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  const gradeOptions = schoolLevel === 'ORTAOKUL' 
    ? ['5. Sınıf', '6. Sınıf', '7. Sınıf', '8. Sınıf (LGS)']
    : ['9. Sınıf', '10. Sınıf', '11. Sınıf', '12. Sınıf (YKS)', 'Mezun'];

  useEffect(() => {
      setGrade(gradeOptions[0]);
  }, [schoolLevel]);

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
  
  const handleStartGuest = () => {
      setError('');
      const mappedExamType: ExamType = schoolLevel === 'ORTAOKUL' ? 'LGS' : 'YKS';
      try {
          const user = authService.loginGuest(mappedExamType); 
          onLogin(user);
      } catch (err: any) {
          setError(err.message);
      }
  };

  const handleQuickLogin = (type: 'school' | 'teacher' | 'lgs' | 'yks' | 'admin') => {
      let u = '';
      let p = '123';
      authService.initializeDB();
      
      if (type === 'school') u = 'demo_ankara';
      else if (type === 'teacher') u = 'demo_ogretmen'; 
      else if (type === 'lgs') u = 'kazim_lgs';
      else if (type === 'yks') u = 'beren_karaca';
      else if (type === 'admin') u = 'admin'; 

      try {
          const user = authService.login(u, p);
          if (user) onLogin(user);
          else setError('Demo verisi yüklenemedi.');
      } catch (e: any) { setError(e.message); }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
        const user = authService.login(username, password);
        if (user) onLogin(user);
        else setError('Kullanıcı bulunamadı veya şifre yanlış.');
    } catch (err: any) { setError(err.message); }
  };

  const handleIndividualRegisterStart = () => {
      setShowUpgrade(true);
  };

  const handlePlanSelection = (plan: PlanType) => {
      setSelectedPlan(plan);
      setShowUpgrade(false);
      setMode('register_pro');
  };

  const handleRegisterClick = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !username || !password || !email || !phone) { setError('Lütfen zorunlu alanları doldurunuz.'); return; }
    setSelectedPlan(mode === 'register_school' ? 'school' : selectedPlan || 'starter');
    setShowPayment(true);
  };

  const handlePaymentSuccess = () => {
      const mappedExamType: ExamType = schoolLevel === 'ORTAOKUL' ? 'LGS' : 'YKS';
      try {
          if (mode === 'register_school') {
              const school = authService.registerSchool(name, username, password, email, phone, address);
              authService.updateUser(school.id, { status: 'active', planType: 'school', studentQuota: studentQuota });
              setSuccessMessage("Okul kaydınız ve ödemeniz başarıyla tamamlandı!");
          } else {
              const user = authService.registerPro(name, username, password, mappedExamType, grade, city, target, email, phone);
              if (selectedPlan) authService.updateUser(user.id, { planType: selectedPlan, status: 'active' });
              setSuccessMessage("Ödemeniz onaylandı ve kaydınız tamamlandı!");
          }
          setMode('login');
          setShowPayment(false);
      } catch (err: any) { 
          setError(err.message); 
          setShowPayment(false);
      }
  };

  const NeuralLogo = () => {
    const rays = Array.from({ length: 40 }).map((_, i) => {
        const angle = (i * 360 / 40) * (Math.PI / 180);
        let len = 70; if (i % 2 === 0) len = 100; if (i % 5 === 0) len = 130;
        const startR = 68; const endR = startR + len;
        const dx = Math.cos(angle); const dy = Math.sin(angle);
        return { x1: 200 + startR * dx, y1: 200 + startR * dy, x2: 200 + endR * dx, y2: 200 + endR * dy, i, color: i % 2 !== 0 ? '#c084fc' : '#22d3ee' };
    });
    return (
        <svg viewBox="0 0 400 400" className="w-full h-full overflow-visible">
            <style>{`
                @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
                @keyframes ray-glow { 0%, 100% { opacity: 0.15; stroke-width: 1; filter: blur(0px); } 50% { opacity: 1; stroke-width: 2.5; filter: blur(1px); } }
                @keyframes node-pulse { 0%, 100% { transform: scale(1); opacity: 0.3; } 50% { transform: scale(1.5); opacity: 1; filter: drop-shadow(0 0 5px currentColor); } }
                .starburst-container { transform-origin: 200px 200px; animation: spin-slow 180s linear infinite; }
                .sequential-ray { animation: ray-glow 3s ease-in-out infinite; }
                .sequential-node { transform-origin: center; animation: node-pulse 3s ease-in-out infinite; }
            `}</style>
            <defs><radialGradient id="coreGlow" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="#22d3ee" stopOpacity="0.3" /><stop offset="100%" stopColor="#020c1b" stopOpacity="0" /></radialGradient></defs>
            <circle cx="200" cy="200" r="140" fill="url(#coreGlow)" />
            <g className="starburst-container">
                {rays.map((ray) => (
                    <g key={ray.i}>
                        <line x1={ray.x1} y1={ray.y1} x2={ray.x2} y2={ray.y2} stroke={ray.color} strokeLinecap="round" className="sequential-ray" style={{ animationDelay: `${ray.i * 0.075}s` }} />
                        <circle cx={ray.x2} cy={ray.y2} r="2.5" fill={ray.color} className="sequential-node" style={{ animationDelay: `${ray.i * 0.075}s`, transformBox: 'fill-box', transformOrigin: 'center' }} />
                    </g>
                ))}
            </g>
            <circle cx="200" cy="200" r="65" fill="#0f172a" stroke="#22d3ee" strokeWidth="2.5" />
            <text x="200" y="215" textAnchor="middle" fontSize="60" fontWeight="900" fill="white" style={{ fontFamily: 'Arial' }}>AI</text>
        </svg>
    );
  };

  if (mode === 'welcome') {
      return (
          <div className="relative w-full h-full bg-[#020c1b] overflow-hidden">
              <UpgradeModal isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} onSelect={handlePlanSelection} />
              
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-cyan-900/20 rounded-full blur-[120px]"></div>
                  <div className="absolute bottom-[-20%] right-[-20%] w-[80%] h-[80%] bg-purple-900/20 rounded-full blur-[120px]"></div>
              </div>

              <div className="absolute inset-0 overflow-y-auto no-scrollbar flex flex-col items-center justify-between p-6 text-center animate-in fade-in zoom-in duration-500">
                  <div className="absolute top-6 right-6 z-50">
                    <button onClick={toggleTheme} className="p-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/70 hover:scale-110 transition-all">
                        {isDark ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                  </div>

                  <div className="flex-1 flex flex-col items-center justify-center w-full max-w-sm space-y-4 z-10 py-6 mt-10">
                      <div className="relative w-64 h-64 flex items-center justify-center mb-4 shrink-0 z-20"><NeuralLogo /></div>
                      
                      <div className="text-center relative z-10 shrink-0">
                          <h1 className="text-5xl font-black tracking-tighter text-white mb-2 drop-shadow-xl">
                              SINAV<span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-400">KOÇU</span>
                          </h1>
                          <div className="flex items-center justify-center gap-2 text-sm font-medium text-slate-400 mt-1">
                              <span className="flex items-center gap-1"><Cpu size={14} className="text-cyan-400"/> Yapay Zeka</span>
                              <span className="w-1.5 h-1.5 bg-slate-600 rounded-full"></span>
                              <span className="flex items-center gap-1"><Atom size={14} className="text-purple-400"/> {schoolLevel} Hazırlık</span>
                          </div>
                      </div>

                      <div className="w-full bg-slate-800/50 p-1.5 rounded-2xl border border-slate-700 shadow-lg flex gap-2 backdrop-blur-sm shrink-0">
                          <button onClick={() => setSchoolLevel('ORTAOKUL')} className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${schoolLevel === 'ORTAOKUL' ? 'bg-cyan-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-700'}`}><BookOpen size={16} /> Ortaokul (5-8)</button>
                          <button onClick={() => setSchoolLevel('LISE')} className={`flex-1 py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${schoolLevel === 'LISE' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:bg-slate-700'}`}><GraduationCap size={16} /> Lise (9-12)</button>
                      </div>

                      <div className="w-full space-y-3 shrink-0">
                          <button onClick={handleStartGuest} className={`w-full group relative overflow-hidden text-white p-4 rounded-xl shadow-lg hover:scale-[1.02] transition-all bg-gradient-to-r from-blue-600 to-indigo-600 border border-blue-400/30`}>
                              <div className="flex items-center justify-center gap-3"><span className="font-bold text-base">Ücretsiz Dene (Misafir Girişi)</span><ChevronRight size={18} className="text-white"/></div>
                              <p className="text-[9px] font-bold opacity-60 mt-1 uppercase tracking-widest">Haftada 1 Kez Kullanım Hakkı</p>
                          </button>

                          <div className="grid grid-cols-2 gap-3">
                              <button onClick={() => setMode('login')} className="flex flex-col items-center justify-center gap-1 p-4 bg-slate-800/80 border border-slate-700 rounded-xl hover:border-cyan-500 transition-all shadow-sm"><LogIn size={20} className="text-slate-400" /><span className="text-xs font-bold text-slate-300">Giriş Yap</span></button>
                              <button onClick={handleIndividualRegisterStart} className="flex flex-col items-center justify-center gap-1 p-4 bg-slate-800/80 border border-slate-700 rounded-xl hover:border-purple-500 transition-all shadow-sm relative overflow-hidden"><div className="absolute top-0 right-0 bg-purple-600 text-white text-[8px] px-2 py-0.5 font-black uppercase tracking-tighter">199₺'den</div><Crown size={20} className="text-purple-500" /><span className="text-xs font-bold text-slate-300">Bireysel Kayıt</span></button>
                          </div>

                          <button onClick={() => setMode('register_school')} className="w-full flex items-center justify-center gap-3 p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all group relative overflow-hidden"><div className="absolute top-0 right-0 bg-blue-600 text-white text-[8px] px-2 py-0.5 font-black uppercase tracking-tighter">-%30 İNDİRİM</div><Building2 size={20} className="text-blue-400" /><span className="text-sm font-bold text-slate-200">Kurum / Okul Kaydı</span><ChevronRight size={16} className="text-slate-500 group-hover:translate-x-1 transition-transform" /></button>

                          {error && <div className="p-3 bg-red-900/40 border border-red-500/50 text-red-100 text-[11px] rounded-xl font-bold w-full text-left flex items-start gap-2 animate-bounce"><AlertCircle size={16} className="shrink-0 text-red-400" /><span>{error}</span></div>}
                      </div>
                  </div>

                  <div className="relative z-10 w-full max-w-sm mt-4 p-3 rounded-2xl border border-dashed border-slate-800 shrink-0">
                      <p className="text-[10px] font-bold text-slate-600 uppercase text-center mb-2">Hızlı Test Girişi (Demo)</p>
                      <div className="grid grid-cols-2 gap-2">
                          <button onClick={() => handleQuickLogin('school')} className="py-2 bg-blue-900/30 text-blue-400 rounded-lg text-[10px] font-bold border border-blue-900/50 flex items-center justify-center gap-1"><School size={10}/> Kurum</button>
                          <button onClick={() => handleQuickLogin('teacher')} className="py-2 bg-orange-900/30 text-orange-400 rounded-lg text-[10px] font-bold border border-orange-900/50 flex items-center justify-center gap-1"><GraduationCap size={10}/> Öğretmen</button>
                          <button onClick={() => handleQuickLogin('lgs')} className="py-2 bg-cyan-900/30 text-cyan-400 rounded-lg text-[10px] font-bold border border-cyan-900/50 flex items-center justify-center gap-1"><BookOpen size={10}/> 8. Sınıf</button>
                          <button onClick={() => handleQuickLogin('yks')} className="py-2 bg-purple-900/30 text-purple-400 rounded-lg text-[10px] font-bold border border-purple-900/50 flex items-center justify-center gap-1"><GraduationCap size={10}/> 12. Sınıf</button>
                          <button onClick={() => handleQuickLogin('admin')} className="col-span-2 py-2 bg-red-900/30 text-red-400 rounded-lg text-[10px] font-bold border border-red-900/50 flex items-center justify-center gap-1"><ShieldCheck size={10}/> Sistem Yöneticisi</button>
                      </div>
                  </div>
              </div>
          </div>
      );
  }

  const isRegister = mode.includes('register');
  const isSchool = mode === 'register_school';
  const isAdmin = mode === 'admin_login';

  return (
    <div className="flex flex-col items-center justify-center h-full p-6 animate-in slide-in-from-right duration-300 bg-slate-50 dark:bg-slate-900 overflow-y-auto no-scrollbar">
        <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onSuccess={handlePaymentSuccess} planType={selectedPlan || 'starter'} studentCount={isSchool ? studentQuota : 1} />
        <button onClick={toggleTheme} className="absolute top-6 right-6 z-50 p-2.5 rounded-full bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 text-slate-500 transition-all">{isDark ? <Sun size={20} /> : <Moon size={20} />}</button>
        <div className="w-full max-w-sm bg-white dark:bg-slate-800 p-8 rounded-[2.5rem] shadow-xl border border-slate-100 dark:border-slate-700 my-auto">
            <button onClick={() => { setMode('welcome'); setError(''); setSuccessMessage(''); }} className="text-xs text-slate-400 font-bold mb-6 flex items-center gap-1 hover:text-slate-600">← Geri Dön</button>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-1">{isAdmin ? 'Yönetici Girişi' : (mode === 'login' ? 'Giriş Yap' : (isSchool ? 'Kurum Kaydı' : `Bireysel Kayıt`))}</h2>
            <p className="text-xs text-slate-400 mb-6 uppercase tracking-wider font-bold">{isSchool ? 'Okul ve Dershaneler İçin Toplu Lisans' : (!isAdmin && mode !== 'login' ? `${selectedPlan?.toUpperCase()} Paket Aktivasyonu` : 'Sınav Koçu Platformu')}</p>
            {successMessage && <div className="mb-4 p-3 bg-green-50 text-green-700 text-xs rounded-xl font-bold border border-green-100 flex items-center gap-2 animate-in fade-in"><CheckCircle2 size={16} /> {successMessage}</div>}
            {error && <div className="mb-4 p-3 bg-red-50 text-red-600 text-[11px] rounded-xl font-medium border border-red-100 flex items-center gap-2 animate-in fade-in"><AlertCircle size={14} className="shrink-0" /> {error}</div>}
            <form onSubmit={mode === 'login' || isAdmin ? handleLogin : handleRegisterClick} className="space-y-4">
                {isRegister && (
                    <div className="space-y-4">
                        {isSchool && (
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-800 space-y-4">
                                <div className="flex justify-between items-center"><label className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase flex items-center gap-2"><Users size={14}/> Öğrenci Sayısı</label><span className="text-lg font-black text-blue-700 dark:text-blue-300">{studentQuota}</span></div>
                                <input type="range" min="10" max="500" step="10" value={studentQuota} onChange={(e) => setStudentQuota(parseInt(e.target.value))} className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600" />
                                <div className="flex justify-between items-end pt-2 border-t border-blue-100 dark:border-blue-800"><div><p className="text-[9px] text-blue-400 font-bold line-through">{studentQuota * INDIVIDUAL_PRO_PRICE}₺</p><p className="text-sm font-black text-blue-700 dark:text-blue-300">Toplam: {(studentQuota * SCHOOL_PRICE_PER_STUDENT).toLocaleString()}₺</p></div><div className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-[10px] font-black flex items-center gap-1"><Zap size={10} fill="currentColor"/> %30 İNDİRİM</div></div>
                            </div>
                        )}
                        <div><label className="text-[10px] font-black text-slate-400 ml-1 uppercase">{isSchool ? 'Okul/Dershane Adı' : 'Ad Soyad'}</label><input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600 outline-none text-slate-900 dark:text-white focus:border-blue-500 transition-colors" /></div>
                        <div className="grid grid-cols-2 gap-3"><div><label className="text-[10px] font-black text-slate-400 ml-1 uppercase">E-posta</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600 outline-none text-sm" /></div><div><label className="text-[10px] font-black text-slate-400 ml-1 uppercase">Telefon</label><input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600 outline-none text-sm" /></div></div>
                    </div>
                )}
                <div><label className="text-[10px] font-black text-slate-400 ml-1 uppercase">Kullanıcı Adı</label><input type="text" required value={username} onChange={(e) => setUsername(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600 outline-none text-slate-900 dark:text-white focus:border-blue-500 transition-colors" /></div>
                <div><div className="flex justify-between items-center ml-1"><label className="text-[10px] font-black text-slate-400 uppercase">{isRegister ? 'Şifre Belirle' : 'Şifre'}</label></div><input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-2xl border border-slate-200 dark:border-slate-600 outline-none text-slate-900 dark:text-white focus:border-blue-500 transition-colors" /></div>
                <button type="submit" className={`w-full py-4 text-white font-black rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 group ${isAdmin ? 'bg-slate-800' : isSchool ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200' : 'bg-purple-600 hover:bg-purple-700 shadow-purple-200'}`}>{mode === 'login' || isAdmin ? 'Giriş Yap' : 'Ödeme Adımına Geç'}<ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></button>
            </form>
        </div>
    </div>
  );
};

export default LoginPage;
