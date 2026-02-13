
import React, { useState } from 'react';
import { X, ChevronRight, Brain, BookX, Calendar, Trophy, Zap, ArrowRight, Check } from 'lucide-react';

interface OnboardingTourProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOUR_STEPS = [
  {
    title: "Ödev Koçuna Hoş Geldin! 👋",
    desc: "Sınav ve ödev maratonunda seni destekleyecek, yapay zeka destekli kişisel asistanınla tanış.",
    icon: Zap,
    color: "text-yellow-500",
    bg: "bg-yellow-50",
    gradient: "from-yellow-400 to-orange-500"
  },
  {
    title: "🤖 AI ile Ödev & Soru Çözümü",
    desc: "Ödevlerinde zorlandın mı? Sorunun fotoğrafını çek veya buraya yaz. Yapay zeka anında çözsün ve sana anlatsın.",
    icon: Brain,
    color: "text-purple-600",
    bg: "bg-purple-50",
    gradient: "from-purple-500 to-indigo-600"
  },
  {
    title: "📒 Akıllı Hata Defteri",
    desc: "Yanlışların, en iyi öğretmenindir. Hatalı sorularını kaydediyoruz ve yapay zeka sana özel tekrar programı oluşturuyor.",
    icon: BookX,
    color: "text-red-500",
    bg: "bg-red-50",
    gradient: "from-red-500 to-pink-600"
  },
  {
    title: "📅 Kişisel Planlayıcı",
    desc: "Hedeflerine uygun, dinamik bir çalışma programı. Ne zaman ne çalışacağını senin yerine biz planlıyoruz.",
    icon: Calendar,
    color: "text-blue-500",
    bg: "bg-blue-50",
    gradient: "from-blue-400 to-cyan-500"
  },
  {
    title: "🏆 Başarılarını Kutla",
    desc: "Düzenli çalış, seriler yap, puan topla ve rozetleri kazan. Motivasyonun hep zirvede olsun!",
    icon: Trophy,
    color: "text-orange-500",
    bg: "bg-orange-50",
    gradient: "from-orange-400 to-yellow-500"
  }
];

const OnboardingTour: React.FC<OnboardingTourProps> = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onClose();
    }
  };

  const stepData = TOUR_STEPS[currentStep];
  const isLastStep = currentStep === TOUR_STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col min-h-[500px]">
        
        {/* Top Graphics */}
        <div className={`h-48 w-full bg-gradient-to-br ${stepData.gradient} relative flex items-center justify-center transition-colors duration-500`}>
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
            
            <div className="bg-white/20 backdrop-blur-md p-6 rounded-full shadow-xl border-4 border-white/10 relative z-10 animate-in zoom-in duration-500 key={currentStep}">
                <stepData.icon size={64} className="text-white drop-shadow-md" />
            </div>

            <button 
                onClick={onClose}
                className="absolute top-4 right-4 bg-black/20 hover:bg-black/30 text-white p-2 rounded-full backdrop-blur-sm transition-colors"
            >
                <X size={20} />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-8 flex flex-col items-center text-center">
            <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-4 animate-in slide-in-from-bottom-2 duration-300 key={`t-${currentStep}`}">
                {stepData.title}
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed mb-8 animate-in slide-in-from-bottom-4 duration-300 key={`d-${currentStep}`}">
                {stepData.desc}
            </p>

            <div className="mt-auto w-full space-y-6">
                {/* Dots */}
                <div className="flex justify-center gap-2">
                    {TOUR_STEPS.map((_, idx) => (
                        <div 
                            key={idx} 
                            className={`h-2 rounded-full transition-all duration-300 ${idx === currentStep ? `w-8 bg-gradient-to-r ${stepData.gradient}` : 'w-2 bg-slate-200 dark:bg-slate-700'}`}
                        />
                    ))}
                </div>

                <button 
                    onClick={handleNext}
                    className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg shadow-blue-500/30 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 bg-gradient-to-r ${stepData.gradient}`}
                >
                    {isLastStep ? (
                        <>Başla <Check size={20} /></>
                    ) : (
                        <>Devam Et <ArrowRight size={20} /></>
                    )}
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default OnboardingTour;
