
import React, { useState } from 'react';
import { Check, X, Crown, Star, Zap, Sparkles, ShieldCheck, Rocket, Trophy } from 'lucide-react';
import PaymentModal from './PaymentModal';
import { PlanType } from '../types';

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect?: (plan: PlanType) => void; // Added for registration flow
  featureName?: string;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, onClose, onSelect, featureName }) => {
  const [isYearly, setIsYearly] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  if (!isOpen) return null;

  // New Prices based on 199 / 599 / 1199 with 20% yearly discount
  const tiers = [
      {
          id: 'starter' as PlanType,
          name: 'Başlangıç',
          price: isYearly ? 159 : 199, // 199 * 0.8 = 159.2
          desc: 'Soru çözmeye yeni başlayanlar için.',
          icon: Rocket,
          color: 'text-blue-500',
          bg: 'bg-blue-50',
          btn: 'bg-blue-600',
          features: [
              'Sınırsız Yazılı AI Sohbet',
              'Günde 5 Soru Analizi (Resim)',
              'Haftalık Çalışma Programı',
              'Günde 1 Deneme Sınavı Oluşturma',
              '❌ Robot Öğretmen (Sesli)'
          ]
      },
      {
          id: 'pro' as PlanType,
          name: 'Pro Paket',
          price: isYearly ? 479 : 599, // 599 * 0.8 = 479.2
          desc: 'En popüler, tam dengeli sınav koçluğu.',
          icon: Sparkles,
          color: 'text-purple-600',
          bg: 'bg-purple-50',
          btn: 'bg-purple-600',
          popular: true,
          features: [
              'Her Şey Sınırsız (Yazı/Resim)',
              'Günde 3 Deneme Sınavı (AI)',
              'Günde 30 Dakika Robot Öğretmen',
              'Detaylı Gelişim Analizleri',
              'Hata Defteri Senkronizasyonu'
          ]
      },
      {
          id: 'elite' as PlanType,
          name: 'Elite / Özel Ders',
          price: isYearly ? 959 : 1199, // 1199 * 0.8 = 959.2
          desc: 'Limitleri kaldırın, başarıya odaklanın.',
          icon: Trophy,
          color: 'text-amber-600',
          bg: 'bg-amber-50',
          btn: 'bg-slate-900',
          features: [
              'Günde 90 Dakika Robot Öğretmen',
              'Sınırsız Deneme Sınavı',
              'Yüksek Kalite AI Modelleri',
              'Veli / Öğretmen Raporlama',
              '7/24 Teknik Destek Önceliği'
          ]
      }
  ];

  const handlePlanSelect = (id: PlanType) => {
      if (onSelect) {
          onSelect(id);
      } else {
          setSelectedPlan(id);
          setShowPayment(true);
      }
  };

  const handlePaymentSuccess = () => {
      setShowPayment(false);
      onClose();
      window.location.reload();
  };

  return (
    <>
    <PaymentModal 
        isOpen={showPayment} 
        onClose={() => setShowPayment(false)} 
        onSuccess={handlePaymentSuccess} 
        planType={selectedPlan || 'pro'} 
    />
    
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 w-full max-w-6xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col max-h-[95vh] relative">
        
        <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 hover:bg-slate-200 z-10">
            <X size={24} />
        </button>

        <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2">Limitlerini Kaldır, Geleceğini İnşa Et!</h2>
            <p className="text-slate-500 text-sm max-w-2xl mx-auto">
                {featureName ? `"${featureName}" özelliğine erişmek için sana en uygun paketi seç.` : 'Robo Teacher ile sınav maratonunda bir adım öne geç.'}
            </p>

            <div className="flex justify-center mt-6">
                <div className="bg-slate-200 dark:bg-slate-800 p-1 rounded-2xl flex">
                    <button onClick={() => setIsYearly(false)} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${!isYearly ? 'bg-white dark:bg-slate-700 shadow text-slate-800 dark:text-white' : 'text-slate-500'}`}>AYLIK</button>
                    <button onClick={() => setIsYearly(true)} className={`px-6 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${isYearly ? 'bg-white dark:bg-slate-700 shadow text-slate-800 dark:text-white' : 'text-slate-500'}`}>
                        YILLIK <span className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-[10px]">-%20</span>
                    </button>
                </div>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {tiers.map((tier) => (
                    <div key={tier.id} className={`relative p-8 rounded-[2rem] border-2 transition-all duration-300 flex flex-col ${tier.popular ? 'border-purple-500 bg-purple-50/5 scale-105 shadow-xl' : 'border-slate-100 dark:border-slate-800 hover:border-blue-200'}`}>
                        {tier.popular && (
                            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-purple-600 text-white px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">EN ÇOK TERCİH EDİLEN</div>
                        )}
                        
                        <div className="flex items-center gap-3 mb-4">
                            <div className={`p-3 rounded-2xl ${tier.bg} ${tier.color}`}><tier.icon size={28} /></div>
                            <div>
                                <h3 className="text-xl font-black text-slate-800 dark:text-white">{tier.name}</h3>
                                <p className="text-[10px] text-slate-400 font-bold uppercase">{tier.desc}</p>
                            </div>
                        </div>

                        <div className="mb-6">
                            <div className="flex items-baseline gap-1">
                                <span className="text-4xl font-black text-slate-800 dark:text-white">{tier.price}₺</span>
                                <span className="text-slate-400 text-sm font-bold">/ ay</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1 font-medium">{isYearly ? `Yıllık faturalandırılır (Toplam ${tier.price * 12}₺)` : 'Her ay yenilenir'}</p>
                        </div>

                        <div className="space-y-4 flex-1 mb-8">
                            {tier.features.map((f, i) => (
                                <div key={i} className="flex gap-3 items-start text-xs text-slate-600 dark:text-slate-300">
                                    {f.includes('❌') ? <X size={14} className="text-red-400 shrink-0 mt-0.5" /> : <Check size={14} className="text-green-500 shrink-0 mt-0.5" />}
                                    <span className={f.includes('❌') ? 'opacity-50' : ''}>{f.replace('❌ ', '')}</span>
                                </div>
                            ))}
                        </div>

                        <button 
                            onClick={() => handlePlanSelect(tier.id)}
                            className={`w-full py-4 rounded-2xl text-white font-black text-sm shadow-lg hover:brightness-110 active:scale-95 transition-all ${tier.btn}`}
                        >
                            BU PAKETİ SEÇ
                        </button>
                    </div>
                ))}
            </div>
        </div>

        <div className="p-4 text-center bg-slate-50 dark:bg-slate-800/30 text-[10px] text-slate-400 font-medium">
            Ödemeleriniz SSL sertifikalı güvenli altyapı ile korunmaktadır.
        </div>
      </div>
    </div>
    </>
  );
};

export default UpgradeModal;
