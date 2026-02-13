
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { UserStats, Badge } from '../types';
import { Smile, Frown, Meh, BatteryLow, Zap, Lock, Award, Flame, Brain, Target, Star, Leaf, Timer, Wind, RefreshCw, Quote } from 'lucide-react';
import { getMoodAdvice } from '../services/geminiService';

interface MotivationProps {
  stats: UserStats;
}

// Define Badges Logic
const BADGES: Badge[] = [
  {
    id: 'first_steps',
    name: 'İlk Adım',
    description: 'İlk görevi tamamla',
    iconName: 'leaf',
    colorClass: 'bg-green-100 text-green-600',
    condition: (stats) => stats.tasksCompleted >= 1
  },
  {
    id: 'streak_master',
    name: 'İstikrar',
    description: '3 gün seri yap',
    iconName: 'flame',
    colorClass: 'bg-orange-100 text-orange-600',
    condition: (stats) => stats.streak >= 3
  },
  {
    id: 'brain_power',
    name: 'Beyin Gücü',
    description: '10 görev tamamla',
    iconName: 'brain',
    colorClass: 'bg-blue-100 text-blue-600',
    condition: (stats) => stats.tasksCompleted >= 10
  },
  {
    id: 'champion',
    name: 'Şampiyon',
    description: '1000 puan topla',
    iconName: 'award',
    colorClass: 'bg-purple-100 text-purple-600',
    condition: (stats) => stats.points >= 1000
  },
  {
    id: 'star_student',
    name: 'Yıldız',
    description: '50 görev tamamla',
    iconName: 'star',
    colorClass: 'bg-yellow-100 text-yellow-600',
    condition: (stats) => stats.tasksCompleted >= 50
  },
  {
    id: 'legend',
    name: 'Efsane',
    description: '30 gün seri yap',
    iconName: 'target',
    colorClass: 'bg-red-100 text-red-600',
    condition: (stats) => stats.streak >= 30
  }
];

const AFFIRMATIONS = [
    "Elimden gelenin en iyisini yapıyorum ve bu yeterli.",
    "Zorluklar beni daha güçlü ve zeki yapıyor.",
    "Bugün yeni şeyler öğrenmek için harika bir gün.",
    "Hatalarım başarısızlık değil, öğrenme fırsatıdır.",
    "Her gün hedefime bir adım daha yaklaşıyorum.",
    "Sakinim, odaklıyım ve başarabilirim.",
    "Emeklerimin karşılığını mutlaka alacağım."
];

// LGS Date (Estimated for 2025 - Can be made dynamic for YKS later)
const EXAM_DATE = new Date('2025-06-01T09:30:00');

const Motivation: React.FC<MotivationProps> = ({ stats }) => {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [advice, setAdvice] = useState<string | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  
  // Affirmation State
  const [affirmation, setAffirmation] = useState(AFFIRMATIONS[0]);

  // Breathing Exercise State
  const [breathState, setBreathState] = useState<'idle' | 'inhale' | 'hold' | 'exhale'>('idle');
  const [timeLeft, setTimeLeft] = useState<{days: number, hours: number, minutes: number}>({ days: 0, hours: 0, minutes: 0 });

  useEffect(() => {
    // Countdown Timer Logic
    const timer = setInterval(() => {
        const now = new Date();
        const diff = EXAM_DATE.getTime() - now.getTime();
        if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            setTimeLeft({ days, hours, minutes });
        }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleMoodSelect = async (mood: string, moodLabel: string) => {
    setSelectedMood(mood);
    setLoadingAdvice(true);
    const aiAdvice = await getMoodAdvice(moodLabel);
    setAdvice(aiAdvice);
    setLoadingAdvice(false);
  };

  const getNewAffirmation = () => {
      const randomIdx = Math.floor(Math.random() * AFFIRMATIONS.length);
      setAffirmation(AFFIRMATIONS[randomIdx]);
  };

  const startBreathing = () => {
      if (breathState !== 'idle') return;
      
      const cycle = () => {
          setBreathState('inhale');
          setTimeout(() => {
              setBreathState('hold');
              setTimeout(() => {
                  setBreathState('exhale');
                  setTimeout(() => {
                      setBreathState('idle'); // Or loop
                  }, 4000); // Exhale for 4s
              }, 4000); // Hold for 4s
          }, 4000); // Inhale for 4s
      };
      cycle();
  };

  const getIcon = (name: string, size: number = 24) => {
    const props = { size };
    switch (name) {
      case 'leaf': return <Leaf {...props} />;
      case 'flame': return <Flame {...props} />;
      case 'brain': return <Brain {...props} />;
      case 'award': return <Award {...props} />;
      case 'star': return <Star {...props} fill="currentColor" />;
      case 'target': return <Target {...props} />;
      default: return <Award {...props} />;
    }
  };

  return (
    <Layout title="GELİŞİM" subtitle="Mental Sağlık & Başarılar">
      <div className="p-4 space-y-6">

        {/* 1. EXAM COUNTDOWN */}
        <div className="bg-slate-800 rounded-3xl p-6 text-white shadow-lg flex items-center justify-between relative overflow-hidden">
             <div className="absolute -right-6 -top-6 w-24 h-24 bg-blue-500 rounded-full blur-2xl opacity-20"></div>
             <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-purple-500 rounded-full blur-2xl opacity-20"></div>
             
             <div className="relative z-10">
                 <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Sınav Geri Sayım</h2>
                 <p className="text-2xl font-bold flex items-baseline gap-1">
                     {timeLeft.days} <span className="text-sm font-medium text-slate-400">Gün</span>
                     <span className="mx-1 opacity-30">|</span>
                     {timeLeft.hours} <span className="text-sm font-medium text-slate-400">Saat</span>
                     <span className="mx-1 opacity-30">|</span>
                     {timeLeft.minutes} <span className="text-sm font-medium text-slate-400">Dk</span>
                 </p>
             </div>
             <div className="bg-white/10 p-3 rounded-2xl relative z-10">
                 <Timer size={24} className="text-blue-300" />
             </div>
        </div>

        {/* 2. MOOD TRACKER */}
        <div className="bg-white p-6 rounded-3xl shadow-soft border border-slate-50">
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4 text-center">
            Bugün Nasıl Hissediyorsun?
          </h2>
          
          <div className="flex justify-between md:justify-around items-center mb-6">
            {[
              { id: 'happy', icon: Smile, color: 'text-green-500', bg: 'bg-green-50', label: 'Mutlu' },
              { id: 'energetic', icon: Zap, color: 'text-yellow-500', bg: 'bg-yellow-50', label: 'Enerjik' },
              { id: 'neutral', icon: Meh, color: 'text-blue-400', bg: 'bg-blue-50', label: 'Normal' },
              { id: 'tired', icon: BatteryLow, color: 'text-orange-400', bg: 'bg-orange-50', label: 'Yorgun' },
              { id: 'anxious', icon: Frown, color: 'text-red-400', bg: 'bg-red-50', label: 'Kaygılı' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleMoodSelect(item.id, item.label)}
                className={`flex flex-col items-center gap-2 transition-all duration-300 ${
                  selectedMood === item.id ? 'scale-110' : 'opacity-60 hover:opacity-100 hover:scale-105'
                }`}
              >
                <div className={`p-3 rounded-2xl ${item.bg} ${item.color} shadow-sm`}>
                  <item.icon size={28} />
                </div>
                <span className="text-[10px] font-bold text-slate-400 md:text-xs">{item.label}</span>
              </button>
            ))}
          </div>

          {/* AI Advice Box */}
          {(advice || loadingAdvice) && (
            <div className="animate-in fade-in slide-in-from-top-4 duration-500">
               <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-5 rounded-2xl border border-indigo-100 relative">
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-full text-[10px] font-bold text-indigo-500 shadow-sm border border-indigo-50">
                     KOÇ TAVSİYESİ
                  </div>
                  {loadingAdvice ? (
                    <div className="flex justify-center py-2">
                       <div className="flex gap-1">
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-100"></div>
                          <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-200"></div>
                       </div>
                    </div>
                  ) : (
                    <p className="text-sm text-indigo-900 font-medium text-center leading-relaxed">
                      "{advice}"
                    </p>
                  )}
               </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 3. BREATHING EXERCISE */}
            <div className="bg-gradient-to-br from-cyan-500 to-blue-500 rounded-3xl p-6 text-white shadow-lg flex flex-col items-center justify-between min-h-[200px] overflow-hidden relative">
                <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                
                <div className="z-10 w-full flex justify-between items-start mb-4">
                    <h3 className="font-bold text-sm flex items-center gap-2">
                        <Wind size={18} />
                        Odaklanma Egzersizi
                    </h3>
                </div>

                <div className="relative z-10 flex flex-col items-center justify-center flex-1 w-full">
                    {breathState === 'idle' ? (
                        <button 
                            onClick={startBreathing}
                            className="bg-white/20 backdrop-blur-md border-2 border-white/30 rounded-full w-24 h-24 flex items-center justify-center font-bold text-lg hover:bg-white/30 transition-all active:scale-95 shadow-xl"
                        >
                            BAŞLA
                        </button>
                    ) : (
                        <div className="relative">
                            <div className={`w-32 h-32 rounded-full border-4 border-white/30 flex items-center justify-center transition-all duration-[4000ms] ease-in-out ${
                                breathState === 'inhale' ? 'scale-110 bg-white/20' : 
                                breathState === 'hold' ? 'scale-110 bg-white/40' : 
                                'scale-75 bg-white/10'
                            }`}>
                                <span className="font-bold text-xl tracking-widest uppercase animate-pulse">
                                    {breathState === 'inhale' ? 'NEFES AL' : breathState === 'hold' ? 'TUT' : 'VER'}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
                <p className="z-10 text-[10px] opacity-70 mt-4">Stresli hissettiğinde 4 saniye kuralını uygula.</p>
            </div>

            {/* 4. AFFIRMATIONS */}
            <div className="bg-orange-50 rounded-3xl p-6 border border-orange-100 flex flex-col justify-between min-h-[200px]">
                <div className="flex justify-between items-start">
                    <div className="p-2 bg-orange-100 rounded-xl text-orange-500">
                        <Quote size={20} />
                    </div>
                    <button onClick={getNewAffirmation} className="p-2 text-orange-300 hover:text-orange-500 transition-colors">
                        <RefreshCw size={18} />
                    </button>
                </div>
                
                <div className="py-4">
                    <p className="text-lg font-bold text-slate-700 leading-snug">
                        "{affirmation}"
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <div className="h-1 flex-1 bg-orange-100 rounded-full overflow-hidden">
                        <div className="h-full w-2/3 bg-orange-300 rounded-full"></div>
                    </div>
                    <span className="text-[10px] font-bold text-orange-400 uppercase">Olumlama</span>
                </div>
            </div>
        </div>

        {/* 5. GAMIFICATION BADGES */}
        <div>
           <div className="flex items-center justify-between px-2 mb-3">
              <h3 className="text-sm font-bold text-slate-700">BAŞARI ROZETLERİ</h3>
              <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded-lg">
                 {BADGES.filter(b => b.condition(stats)).length} / {BADGES.length} Kazanıldı
              </span>
           </div>
           
           <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
             {BADGES.map((badge) => {
               const isUnlocked = badge.condition(stats);
               return (
                 <div 
                   key={badge.id}
                   className={`p-4 rounded-2xl border flex flex-col items-center text-center transition-all ${
                     isUnlocked 
                       ? 'bg-white border-slate-100 shadow-soft' 
                       : 'bg-slate-50 border-slate-100 opacity-70 grayscale'
                   }`}
                 >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 shadow-sm ${
                        isUnlocked ? badge.colorClass : 'bg-slate-200 text-slate-400'
                    }`}>
                        {isUnlocked ? getIcon(badge.iconName) : <Lock size={20} />}
                    </div>
                    <h4 className={`text-sm font-bold mb-1 ${isUnlocked ? 'text-slate-800' : 'text-slate-500'}`}>
                        {badge.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 leading-tight">
                        {badge.description}
                    </p>
                 </div>
               );
             })}
           </div>
        </div>

      </div>
    </Layout>
  );
};

export default Motivation;
