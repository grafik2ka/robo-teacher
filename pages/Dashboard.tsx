
import React, { useEffect, useState, useRef } from 'react';
import Layout from '../components/Layout';
import { UserStats, User, TeacherMessage, PastExamResult, Subject, Badge, Assignment, Student } from '../types';
import { authService } from '../services/authService';
import { configService } from '../services/configService';
import { 
    Clock, CheckCircle2, TrendingUp, Target, Quote, Timer, 
    Activity, FileBarChart, PlaySquare, X, ChevronRight, Flame, 
    Zap, RotateCw, Bell, ClipboardList, Medal, BarChart, 
    Edit3, MessageSquare, PieChart, Smile, Frown, Meh, BatteryLow, 
    Wind, Leaf, Star, Brain, Award, Lock, Crown, LayoutDashboard, 
    BookOpen, Search, Calendar, Filter, ArrowRight, Trophy, HelpCircle, FileText, Upload
} from 'lucide-react';
import { generateDailyQuote, getMoodAdvice } from '../services/geminiService';
import OnboardingTour from '../components/OnboardingTour';

interface DashboardProps {
  stats: UserStats;
  updateStats?: (newStats: Partial<UserStats>) => void;
  onNavigate: (tab: string) => void;
  currentUser: User | null;
}

// --- BADGES DATA ---
interface CoolBadge extends Badge {
    gradient: string;
    glowColor: string;
}

const BADGES: CoolBadge[] = [
  { id: 'first_steps', name: 'İlk Adım', description: 'İlk görevi tamamla', iconName: 'leaf', colorClass: '', gradient: 'from-emerald-400 to-green-600', glowColor: 'shadow-green-500/40', condition: (stats) => stats.tasksCompleted >= 1 },
  { id: 'streak_master', name: 'Ateşli Seri', description: '3 gün aralıksız çalış', iconName: 'flame', colorClass: '', gradient: 'from-orange-400 to-red-600', glowColor: 'shadow-orange-500/40', condition: (stats) => stats.streak >= 3 },
  { id: 'brain_power', name: 'Beyin Gücü', description: '10 görev tamamla', iconName: 'brain', colorClass: '', gradient: 'from-blue-400 to-indigo-600', glowColor: 'shadow-blue-500/40', condition: (stats) => stats.tasksCompleted >= 10 },
  { id: 'star_student', name: 'Yıldız Öğrenci', description: '50 görev tamamla', iconName: 'star', colorClass: '', gradient: 'from-purple-400 to-fuchsia-600', glowColor: 'shadow-purple-500/40', condition: (stats) => stats.tasksCompleted >= 50 },
  { id: 'champion', name: 'Şampiyon', description: '1000 puan topla', iconName: 'trophy', colorClass: '', gradient: 'from-yellow-300 via-amber-400 to-yellow-600', glowColor: 'shadow-yellow-500/40', condition: (stats) => stats.points >= 1000 },
  { id: 'legend', name: 'Efsane', description: '30 gün seri yap', iconName: 'crown', colorClass: '', gradient: 'from-slate-700 to-black', glowColor: 'shadow-slate-500/40', condition: (stats) => stats.streak >= 30 }
];

const getIcon = (name: string, size: number = 24, className?: string) => {
    const props = { size, className };
    switch (name) {
      case 'leaf': return <Leaf {...props} />;
      case 'flame': return <Flame {...props} />;
      case 'brain': return <Brain {...props} />;
      case 'award': return <Award {...props} />;
      case 'star': return <Star {...props} fill="currentColor" />;
      case 'target': return <Target {...props} />;
      case 'trophy': return <Medal {...props} />;
      case 'crown': return <Crown {...props} />;
      default: return <Award {...props} />;
    }
};

const StatCard = ({ title, value, subText, icon: Icon, color, onClick }: any) => (
    <div onClick={onClick} className={`bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden group hover:shadow-md transition-all cursor-pointer`}>
        <div className={`absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
            <Icon size={64} />
        </div>
        <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
                <div className={`p-2 rounded-lg ${color} bg-opacity-10 text-current`}>
                    <Icon size={18} />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</span>
            </div>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-1">{value}</h3>
            <p className="text-xs font-medium text-slate-400">{subText}</p>
        </div>
    </div>
);

const GoalModal: React.FC<{ isOpen: boolean; onClose: () => void; stats: UserStats; onSave: (s: Partial<UserStats>) => void }> = ({ isOpen, onClose, stats, onSave }) => {
    const [localSchool, setLocalSchool] = useState(stats.targetSchool || '');
    const [localTargetNet, setLocalTargetNet] = useState(stats.targetNet || 90);
    const [localCurrentNet, setLocalCurrentNet] = useState(stats.currentNet || 0);
    useEffect(() => { setLocalSchool(stats.targetSchool || ''); setLocalTargetNet(stats.targetNet || 90); setLocalCurrentNet(stats.currentNet || 0); }, [stats, isOpen]);
    const handleSave = () => { onSave({ targetSchool: localSchool, targetNet: Number(localTargetNet), currentNet: Number(localCurrentNet) }); onClose(); };
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-[2rem] shadow-2xl border border-slate-100 dark:border-slate-700 flex flex-col">
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center"><h3 className="font-bold text-slate-800 dark:text-slate-100 text-lg flex items-center gap-2"><Target className="text-orange-500" />Hedeflerini Belirle</h3><button onClick={onClose} className="p-2 bg-slate-50 dark:bg-slate-800 rounded-full text-slate-400 hover:text-slate-600"><X size={20} /></button></div>
                <div className="p-6 space-y-4">
                    <div><label className="text-xs font-bold text-slate-400 ml-1">Hedef Okul/Bölüm</label><input type="text" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-orange-400 text-slate-800 dark:text-slate-100 font-medium" placeholder="Örn: Galatasaray Lisesi" value={localSchool} onChange={(e) => setLocalSchool(e.target.value)}/></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="text-xs font-bold text-slate-400 ml-1">Hedef Net</label><input type="number" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-orange-400 text-slate-800 dark:text-slate-100 font-medium" value={localTargetNet} onChange={(e) => setLocalTargetNet(Number(e.target.value))}/></div>
                        <div><label className="text-xs font-bold text-slate-400 ml-1">Şu Anki Net</label><input type="number" className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-orange-400 text-slate-800 dark:text-slate-100 font-medium" value={localCurrentNet} onChange={(e) => setLocalCurrentNet(Number(e.target.value))}/></div>
                    </div>
                </div>
                <div className="p-5 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 rounded-b-[2rem]"><button onClick={handleSave} className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-lg transition-all active:scale-95">HEDEFLERİ KAYDET</button></div>
            </div>
        </div>
    );
};

const Dashboard: React.FC<DashboardProps> = ({ stats, updateStats, onNavigate, currentUser }) => {
  const [activeSection, setActiveSection] = useState<'overview' | 'assignments' | 'analytics' | 'badges'>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [quote, setQuote] = useState<string>("Yükleniyor...");
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [examHistory, setExamHistory] = useState<PastExamResult[]>([]);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [advice, setAdvice] = useState<string | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [breathState, setBreathState] = useState<'idle' | 'inhale' | 'hold' | 'exhale'>('idle');
  const [showTour, setShowTour] = useState(false);
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [completedUploads, setCompletedUploads] = useState<string[]>([]); 

  const examType = currentUser?.examType || 'LGS';
  const examName = examType === 'YKS' ? 'YKS (TYT)' : 'LGS';

  const loadAssignments = () => {
    if (currentUser) {
        const myAssignments = authService.getAssignmentsForStudent(currentUser);
        setAssignments(myAssignments);
    }
  };

  useEffect(() => {
    const tourSeen = localStorage.getItem('app_onboarding_seen');
    if (!tourSeen) setShowTour(true);

    if (currentUser?.role !== 'school_admin' && currentUser?.role !== 'teacher') {
        generateDailyQuote().then(setQuote);
    }

    const calculateTime = () => {
        const examDate = configService.getExamDate(examType);
        const now = new Date();
        const diff = examDate.getTime() - now.getTime();
        if (diff > 0) {
            setTimeLeft({ 
                days: Math.floor(diff / (1000 * 60 * 60 * 24)), 
                hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)), 
                minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)), 
                seconds: Math.floor((diff % (1000 * 60)) / 1000) 
            });
        }
    };
    calculateTime();
    const interval = setInterval(calculateTime, 1000);

    loadAssignments();
    
    // Listen for storage changes to refresh assignments immediately if added in another tab
    window.addEventListener('storage', loadAssignments);

    const history = localStorage.getItem('exam_history');
    if (history) setExamHistory(JSON.parse(history));

    const uploads = localStorage.getItem('student_uploads');
    if (uploads) setCompletedUploads(JSON.parse(uploads));

    return () => {
        clearInterval(interval);
        window.removeEventListener('storage', loadAssignments);
    };
  }, [currentUser, examType]);

  const handleMoodSelect = async (mood: string, moodLabel: string) => {
    setSelectedMood(mood);
    setLoadingAdvice(true);
    const aiAdvice = await getMoodAdvice(moodLabel);
    setAdvice(aiAdvice);
    setLoadingAdvice(false);
  };

  const startBreathing = () => {
      if (breathState !== 'idle') return;
      setBreathState('inhale');
      setTimeout(() => {
          setBreathState('hold');
          setTimeout(() => {
              setBreathState('exhale');
              setTimeout(() => { setBreathState('idle'); }, 4000); 
          }, 4000); 
      }, 4000); 
  };

  const calculateOverallAccuracy = () => {
      if (examHistory.length === 0) return 0;
      const totalCorrect = examHistory.reduce((acc, curr) => acc + curr.correctCount, 0);
      const totalQuestions = examHistory.reduce((acc, curr) => acc + curr.totalQuestions, 0);
      return Math.round((totalCorrect / totalQuestions) * 100);
  };

  const downloadAttachment = (base64: string, filename: string) => {
      const link = document.createElement('a');
      link.href = base64;
      link.download = filename || 'odev.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleHomeworkUpload = (e: React.ChangeEvent<HTMLInputElement>, assignmentId: string) => {
      const file = e.target.files?.[0];
      if (file) {
          setUploadingId(assignmentId);
          setTimeout(() => {
              setUploadingId(null);
              const newUploads = [...completedUploads, assignmentId];
              setCompletedUploads(newUploads);
              localStorage.setItem('student_uploads', JSON.stringify(newUploads));
              if (updateStats) updateStats({ tasksCompleted: stats.tasksCompleted + 1 });
          }, 1500);
      }
  };

  const targetNet = stats.targetNet || (examType === 'YKS' ? 120 : 90);
  const currentNet = stats.currentNet || 0;

  return (
    <Layout title={`${currentUser?.name} Paneli`} noScroll>
      <GoalModal isOpen={isGoalModalOpen} onClose={() => setIsGoalModalOpen(false)} stats={stats} onSave={(s) => updateStats && updateStats(s)} />
      <OnboardingTour isOpen={showTour} onClose={() => { localStorage.setItem('app_onboarding_seen', 'true'); setShowTour(false); }} />

      <div className="flex h-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-hidden">
          <aside className={`flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} hidden md:flex`}>
              <div className="p-6 flex items-center justify-between">
                  {!isSidebarCollapsed && <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400"><LayoutDashboard size={24} /><span className="font-black text-lg tracking-tighter">ÖĞRENCİ</span></div>}
                  <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 ml-auto"><ChevronRight size={20} className={`transition-transform ${isSidebarCollapsed ? '' : 'rotate-180'}`} /></button>
              </div>
              <nav className="flex-1 px-3 space-y-1">
                  {[
                      { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
                      { id: 'assignments', label: 'Ödevlerim', icon: ClipboardList, badge: assignments.length },
                      { id: 'analytics', label: 'Analizler', icon: PieChart },
                      { id: 'badges', label: 'Başarılar', icon: Medal }
                  ].map((item) => (
                      <button key={item.id} onClick={() => setActiveSection(item.id as any)} className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all font-medium text-sm ${activeSection === item.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'}`}>
                          <item.icon size={20} />
                          {!isSidebarCollapsed && <div className="flex-1 flex justify-between items-center"><span>{item.label}</span>{item.badge ? <span className="bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{item.badge}</span> : null}</div>}
                      </button>
                  ))}
              </nav>
          </aside>

          <main className="flex-1 overflow-y-auto custom-scrollbar relative flex flex-col">
              <div className="p-6 pb-24 space-y-6">
                  {/* Fixed: Use clear sibling conditional blocks to prevent unintentional type narrowing of activeSection */}
                  {activeSection === 'overview' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                              <StatCard title="Puanım" value={stats.points} subText="Seviye 5" icon={Award} color="text-orange-500" />
                              <StatCard title="Seri" value={`${stats.streak} Gün`} subText="Harika Gidiyorsun!" icon={Flame} color="text-red-500" />
                              <StatCard title="Netlerim" value={currentNet} subText={`Hedef: ${targetNet}`} icon={Target} color="text-blue-600" onClick={() => setIsGoalModalOpen(true)} />
                              <StatCard title="Sıralama" value="#42" subText="Sınıfında" icon={Trophy} color="text-yellow-500" />
                          </div>
                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                              <div className="lg:col-span-2 space-y-6">
                                  <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-6 rounded-3xl shadow-lg relative overflow-hidden flex items-center justify-between">
                                      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 rounded-full blur-3xl opacity-20 -mr-10 -mt-10"></div>
                                      <div className="relative z-10">
                                          <div className="flex items-center gap-2 mb-2 text-slate-400 text-xs font-bold uppercase tracking-widest"><Timer size={14} /> {examName} Geri Sayım</div>
                                          <div className="flex gap-4 items-end">
                                              <div><span className="text-4xl font-black">{timeLeft.days}</span><span className="text-xs font-bold text-slate-500 ml-1">GÜN</span></div>
                                              <div><span className="text-2xl font-bold text-slate-400">{timeLeft.hours}</span><span className="text-xs font-bold text-slate-600 ml-1">SAAT</span></div>
                                              <div><span className="text-2xl font-bold text-slate-400">{timeLeft.minutes}</span><span className="text-xs font-bold text-slate-600 ml-1">DK</span></div>
                                          </div>
                                      </div>
                                      <div className="hidden sm:block"><div className="w-16 h-16 rounded-full border-4 border-white/10 flex items-center justify-center animate-pulse"><Clock size={32} className="text-blue-400" /></div></div>
                                  </div>
                                  <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
                                      <div className="flex justify-between items-center mb-4"><h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><ClipboardList size={18} className="text-purple-500"/> Bekleyen Ödevler</h3><button onClick={() => setActiveSection('assignments')} className="text-xs text-blue-600 font-bold hover:underline">Tümünü Gör</button></div>
                                      <div className="space-y-3">
                                          {assignments.slice(0, 3).map(assign => (
                                              <div key={assign.id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer" onClick={() => setActiveSection('assignments')}>
                                                  <div className="flex items-center gap-3"><div className={`w-2 h-10 rounded-full ${assign.type === 'quiz' ? 'bg-red-400' : 'bg-blue-400'}`}></div><div><h4 className="text-sm font-bold text-slate-800 dark:text-white line-clamp-1">{assign.title}</h4><p className="text-[10px] text-slate-400">{assign.subject} • {new Date(assign.dueDate).toLocaleDateString()}</p></div></div>
                                                  <ArrowRight size={16} className="text-slate-300" />
                                              </div>
                                          ))}
                                          {assignments.length === 0 && <div className="text-center py-6 text-slate-400 text-xs">Harika! Bekleyen ödevin yok.</div>}
                                      </div>
                                  </div>
                              </div>
                              <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col gap-6">
                                  <div><h3 className="text-xs font-bold text-slate-400 uppercase mb-3">Modun Nasıl?</h3><div className="grid grid-cols-5 gap-2">{[{ id: 'happy', icon: Smile, color: 'text-green-500' }, { id: 'energetic', icon: Zap, color: 'text-yellow-500' }, { id: 'neutral', icon: Meh, color: 'text-blue-400' }, { id: 'tired', icon: BatteryLow, color: 'text-orange-400' }, { id: 'anxious', icon: Frown, color: 'text-red-400' }].map((item) => (<button key={item.id} onClick={() => handleMoodSelect(item.id, item.id)} className={`w-full aspect-square flex items-center justify-center rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-all ${selectedMood === item.id ? 'bg-slate-100 dark:bg-slate-700 scale-110 shadow-sm' : ''}`}><item.icon size={24} className={item.color} /></button>))}{(advice || loadingAdvice) && (<div className="mt-3 p-3 bg-slate-50 dark:bg-slate-900 rounded-xl text-xs text-slate-600 dark:text-slate-300 italic text-center">{loadingAdvice ? "Analiz ediliyor..." : `"${advice}"`}</div>)}</div>
                                  <div className="w-full h-px bg-slate-100 dark:bg-slate-700"></div>
                                  <div className="text-center flex-1 flex flex-col justify-center">
                                      <div className="relative mx-auto mb-4"><div className={`w-24 h-24 rounded-full border-4 border-cyan-100 dark:border-cyan-900 flex items-center justify-center transition-all duration-[4000ms] ${breathState === 'inhale' ? 'scale-110 bg-cyan-50' : breathState === 'hold' ? 'bg-cyan-100' : 'scale-90 bg-transparent'}`}>{breathState === 'idle' ? <Wind size={32} className="text-cyan-500" /> : <span className="text-xs font-bold text-cyan-600 uppercase">{breathState === 'inhale' ? 'AL' : breathState === 'hold' ? 'TUT' : 'VER'}</span>}</div></div>
                                      <button onClick={startBreathing} className="text-xs font-bold bg-cyan-500 text-white px-4 py-2 rounded-xl hover:bg-cyan-600 transition-colors w-full shadow-lg shadow-cyan-200 dark:shadow-none">{breathState === 'idle' ? 'Odaklanma Egzersizi' : 'Egzersiz Sürüyor...'}</button>
                                  </div>
                              </div>
                          </div>
                          <div className="bg-purple-50 dark:bg-slate-800/50 p-6 rounded-3xl border border-purple-100 dark:border-slate-700 text-center relative overflow-hidden"><Quote size={48} className="absolute top-2 left-2 text-purple-200 dark:opacity-10" /><p className="text-lg font-serif italic text-purple-900 dark:text-purple-100 relative z-10">"{quote}"</p></div>
                      </div>
                  )}

                  {activeSection === 'assignments' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                          <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2"><ClipboardList className="text-blue-500" /> Ödev Takibi</h2>
                          {assignments.length === 0 ? (<div className="text-center py-16 bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700"><div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-4 text-green-500"><CheckCircle2 size={32} /></div><h3 className="font-bold text-slate-700 dark:text-slate-200">Harikasın!</h3><p className="text-sm text-slate-400">Bekleyen hiç ödevin yok. Biraz soru çözmeye ne dersin?</p><button onClick={() => onNavigate('chat')} className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700">Soru Çöz</button></div>) : (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{assignments.map(assign => {
                                      const isCompleted = completedUploads.includes(assign.id);
                                      return (<div key={assign.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-between h-full"><div><div className="flex justify-between items-start mb-2"><span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${assign.type === 'quiz' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>{assign.type === 'quiz' ? 'Sınav' : 'Ödev'}</span><span className="text-xs text-slate-400 font-bold">{new Date(assign.dueDate).toLocaleDateString()}</span></div><h3 className="font-bold text-slate-800 dark:text-white text-lg leading-tight mb-1">{assign.title}</h3><p className="text-xs text-slate-500 dark:text-slate-400 mb-2">{assign.subject} • {assign.topic || 'Genel'}</p>{assign.attachment && (<div className="mt-3 mb-3 p-3 bg-slate-50 dark:bg-slate-700 rounded-xl border border-slate-200 dark:border-slate-600 flex items-center justify-between"><div className="flex items-center gap-2 overflow-hidden"><div className="p-2 bg-white dark:bg-slate-600 rounded-lg text-red-500 shadow-sm"><FileText size={16} /></div><span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{assign.attachmentName || 'Ödev Dosyası.pdf'}</span></div><button onClick={() => downloadAttachment(assign.attachment!, assign.attachmentName || 'odev.pdf')} className="text-[10px] font-bold text-blue-600 hover:text-blue-700 hover:underline">İNDİR</button></div>)}</div>{assign.type === 'quiz' ? (<button onClick={() => onNavigate('exams')} className="w-full py-3 bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-200 rounded-xl text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors flex items-center justify-center gap-2">Sınava Başla <ArrowRight size={16} /></button>) : (<div>{isCompleted ? (<div className="w-full py-3 bg-green-50 text-green-700 rounded-xl text-sm font-bold flex items-center justify-center gap-2"><CheckCircle2 size={16} /> Ödev Gönderildi</div>) : (<label className={`w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${uploadingId === assign.id ? 'bg-slate-100 text-slate-400' : 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-200 dark:shadow-none'}`}>{uploadingId === assign.id ? (<span>Yükleniyor...</span>) : (<><Upload size={16} /> Ödev Gönder</>)}<input type="file" onChange={(e) => handleHomeworkUpload(e, assign.id)} className="hidden" disabled={!!uploadingId} /></label>)}</div>)}</div>);
                                  })}</div>
                          )}
                      </div>
                  )}

                  {activeSection === 'analytics' && (
                      <div className="space-y-6 animate-in fade-in"><div className="grid grid-cols-1 lg:grid-cols-3 gap-6"><div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm"><h3 className="font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2"><BarChart size={20} className="text-purple-500" /> Ders Bazlı Başarı</h3><div className="space-y-4">{[{ label: 'Matematik', val: 75, color: 'bg-blue-500' }, { label: 'Fen Bilimleri', val: 60, color: 'bg-green-500' }, { label: 'Türkçe', val: 85, color: 'bg-red-500' }, { label: 'İngilizce', val: 90, color: 'bg-purple-500' }].map((item, idx) => (<div key={idx}><div className="flex justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-1"><span>{item.label}</span><span>%{item.val}</span></div><div className="w-full bg-slate-100 dark:bg-slate-700 h-3 rounded-full overflow-hidden"><div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.val}%` }}></div></div></div>))}</div></div><div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col items-center justify-center text-center"><div className="relative w-40 h-40 mb-4"><svg className="w-full h-full transform -rotate-90"><circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100 dark:text-slate-700" /><circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray="440" strokeDashoffset={440 - (440 * calculateOverallAccuracy() / 100)} className="text-blue-500 transition-all duration-1000" strokeLinecap="round" /></svg><div className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-4xl font-black text-slate-800 dark:text-white">%{calculateOverallAccuracy()}</span><span className="text-xs font-bold text-slate-400 uppercase">Doğruluk</span></div></div><p className="text-sm text-slate-500">Toplam {examHistory.length} deneme sınavı çözüldü.</p></div></div></div>
                  )}

                  {activeSection === 'badges' && (
                      <div className="space-y-6 animate-in fade-in"><div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-3xl p-6 text-white shadow-lg mb-6 flex justify-between items-center relative overflow-hidden"><div className="relative z-10"><h2 className="text-2xl font-black mb-1">KUPA ODASI</h2><p className="opacity-90 text-sm">Kazandığın başarıları burada sergile.</p></div><Trophy size={64} className="text-white/30 relative z-10" /><div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div></div><div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">{BADGES.map(badge => { const isUnlocked = badge.condition(stats); return (<div key={badge.id} className={`p-5 rounded-2xl border flex flex-col items-center text-center transition-all ${isUnlocked ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-md scale-105' : 'bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 opacity-60 grayscale'}`}><div className={`w-16 h-16 rounded-full flex items-center justify-center mb-3 shadow-inner ${isUnlocked ? `bg-gradient-to-br ${badge.gradient} text-white` : 'bg-slate-200 text-slate-400'}`}>{isUnlocked ? getIcon(badge.iconName, 32) : <Lock size={24} />}</div><h4 className="font-bold text-slate-800 dark:text-white text-sm">{badge.name}</h4><p className="text-[10px] text-slate-400 mt-1">{badge.description}</p>{isUnlocked && <span className="mt-2 text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">KAZANILDI</span>}</div>) })}</div></div>
                  )}
              </div>
          </main>
      </div>
    </Layout>
  );
};

export default Dashboard;
