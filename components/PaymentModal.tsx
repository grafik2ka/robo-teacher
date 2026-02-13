
import React, { useState, useEffect } from 'react';
import { CreditCard, Lock, CheckCircle2, ShieldCheck, Loader2, X, School, Crown, Smartphone, Signal, Rocket, Sparkles, Trophy, Users } from 'lucide-react';
import { authService } from '../services/authService';
import { PlanType } from '../types';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (plan: PlanType) => void;
  planType: PlanType;
  studentCount?: number; // Added to support bulk pricing
}

type BillingCycle = 'monthly' | 'yearly';
type PaymentMethod = 'card' | 'mobile';

const PRICING_BASE: Record<string, any> = {
    starter: {
        name: 'Başlangıç Paketi',
        icon: Rocket,
        color: 'text-blue-500',
        monthly: 199,
        yearly: 1910, // 199 * 12 * 0.8 = 1910.4
    },
    pro: {
        name: 'Pro Paket',
        icon: Sparkles,
        color: 'text-purple-600',
        monthly: 599,
        yearly: 5750, // 599 * 12 * 0.8 = 5750.4
    },
    elite: {
        name: 'Elite / Özel Ders',
        icon: Trophy,
        color: 'text-amber-600',
        monthly: 1199,
        yearly: 11510, // 1199 * 12 * 0.8 = 11510.4
    },
    school: {
        name: 'Kurum Paketi',
        icon: School,
        color: 'text-indigo-600',
        monthly: 419, // Per student after %30 discount from Pro (599 * 0.7)
        yearly: 4000, // Per student yearly approx
    }
};

const PaymentModal: React.FC<PaymentModalProps> = ({ isOpen, onClose, onSuccess, planType, studentCount = 1 }) => {
  const [step, setStep] = useState<'form' | 'processing' | 'success'>('form');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  
  // Form States
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [holderName, setHolderName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  useEffect(() => {
    if (isOpen) {
        setStep('form');
        setCardNumber('');
        setExpiry('');
        setCvc('');
        setHolderName('');
        setPhoneNumber('');
    }
  }, [isOpen]);

  const formatCardNumber = (val: string) => val.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim().substring(0, 19);
  const formatExpiry = (val: string) => val.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2').substring(0, 5);

  const config = PRICING_BASE[planType] || PRICING_BASE.pro;
  const basePrice = billingCycle === 'monthly' ? config.monthly : config.yearly;
  const totalPrice = basePrice * studentCount;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStep('processing');
    
    // Simulate Payment Gateway
    setTimeout(() => {
        const user = authService.getCurrentUser();
        if (user) {
            authService.updateUser(user.id, { 
                planType: planType,
                subscriptionEndDate: billingCycle === 'yearly' 
                    ? new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString()
                    : new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString()
            });
        }
        setStep('success');
        setTimeout(() => {
            onSuccess(planType);
            onClose();
        }, 1500);
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden relative flex flex-col max-h-[95vh]">
        
        <div className="bg-slate-50 dark:bg-slate-800 p-4 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
             <div className="flex items-center gap-2">
                 <ShieldCheck className="text-green-600" size={20} />
                 <span className="text-sm font-black text-slate-700 dark:text-slate-200 uppercase tracking-tighter">Güvenli Ödeme Sistemi</span>
             </div>
             <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors"><X size={20} /></button>
        </div>

        <div className="p-6 overflow-y-auto no-scrollbar">
            {step === 'form' && (
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="p-5 bg-slate-50 dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-inner">
                        <div className="flex items-start gap-4">
                            <div className={`p-4 rounded-2xl bg-white dark:bg-slate-700 ${config.color} shadow-sm`}>
                                <config.icon size={28} />
                            </div>
                            <div className="flex-1">
                                <h4 className="font-black text-slate-800 dark:text-white text-lg">{config.name}</h4>
                                {studentCount > 1 && (
                                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-bold mt-1">
                                        <Users size={12}/> {studentCount} Öğrenci Lisansı (%30 İndirimli)
                                    </div>
                                )}
                                <div className="flex gap-2 mt-3">
                                    <button type="button" onClick={() => setBillingCycle('monthly')} className={`text-[10px] px-3 py-1 rounded-full font-black border transition-all ${billingCycle === 'monthly' ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-400 border-slate-200'}`}>AYLIK</button>
                                    <button type="button" onClick={() => setBillingCycle('yearly')} className={`text-[10px] px-3 py-1 rounded-full font-black border transition-all ${billingCycle === 'yearly' ? 'bg-green-600 text-white border-green-600' : 'bg-white text-slate-400 border-slate-200'}`}>YILLIK %20 EK TASARRUF</button>
                                </div>
                            </div>
                            <div className="text-right">
                                <span className="text-3xl font-black text-slate-800 dark:text-white">{totalPrice.toLocaleString()}₺</span>
                                <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">KDV Dahil</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl">
                        <button type="button" onClick={() => setPaymentMethod('card')} className={`py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${paymentMethod === 'card' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-white' : 'text-slate-500'}`}><CreditCard size={14} /> KREDİ KARTI</button>
                        <button type="button" onClick={() => setPaymentMethod('mobile')} className={`py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all ${paymentMethod === 'mobile' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-white' : 'text-slate-500'}`}><Smartphone size={14} /> MOBİL ÖDEME</button>
                    </div>

                    {paymentMethod === 'card' ? (
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black text-slate-400 ml-1 uppercase">Kart Üzerindeki İsim</label>
                                <input type="text" required value={holderName} onChange={e => setHolderName(e.target.value)} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm focus:border-blue-500 outline-none transition-colors" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black text-slate-400 ml-1 uppercase">Kart Numarası</label>
                                <input type="text" required value={cardNumber} onChange={e => setCardNumber(formatCardNumber(e.target.value))} maxLength={19} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-mono focus:border-blue-500 outline-none transition-colors" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 ml-1 uppercase">AA/YY</label>
                                    <input type="text" required value={expiry} onChange={e => setExpiry(formatExpiry(e.target.value))} maxLength={5} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-center font-mono focus:border-blue-500 outline-none" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black text-slate-400 ml-1 uppercase">CVC</label>
                                    <input type="text" required value={cvc} onChange={e => setCvc(e.target.value.replace(/\D/g, '').substring(0,3))} maxLength={3} className="w-full p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm text-center font-mono focus:border-blue-500 outline-none" />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl text-[11px] text-blue-700 dark:text-blue-300 font-medium leading-relaxed">Ödeme tutarı telefon faturanıza yansıtılacaktır. Onay kodu SMS ile gönderilecektir.</div>
                            <input type="tel" required placeholder="5XX XXX XX XX" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} className="w-full p-5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-center text-xl font-black focus:border-blue-500 outline-none" />
                        </div>
                    )}

                    <button type="submit" className="w-full py-5 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl font-black shadow-xl hover:scale-[1.01] active:scale-95 transition-all text-sm tracking-widest">ÖDEMEYİ GÜVENLE TAMAMLA</button>
                </form>
            )}

            {step === 'processing' && (
                <div className="py-24 flex flex-col items-center text-center animate-in fade-in">
                    <div className="relative mb-8">
                        <div className="w-20 h-20 border-4 border-slate-100 rounded-full"></div>
                        <div className="w-20 h-20 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
                    </div>
                    <h3 className="text-xl font-black text-slate-800 dark:text-white">Banka Onayı Bekleniyor</h3>
                    <p className="text-sm text-slate-500 mt-2">İşleminiz yüksek güvenlikli 3D Secure hattı <br/> üzerinden tamamlanıyor...</p>
                </div>
            )}

            {step === 'success' && (
                <div className="py-24 flex flex-col items-center text-center animate-in zoom-in-95">
                    <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mb-8 shadow-xl animate-bounce">
                        <CheckCircle2 size={48} />
                    </div>
                    <h3 className="text-3xl font-black text-slate-800 dark:text-white">Ödeme Başarılı!</h3>
                    <p className="text-slate-500 mt-3 font-medium">Aboneliğiniz anında aktive edildi. <br/> Platformun keyfini çıkarın!</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;
