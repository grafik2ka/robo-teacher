
import React, { useState } from 'react';
import Layout from '../components/Layout';
import { UserStats, User } from '../types';
import { authService } from '../services/authService';
import { usageService } from '../services/usageService';
import { generateParentReport } from '../services/geminiService';
import { Award, BookOpen, Clock, Settings, Crown, CreditCard, Calendar, Shield, LogOut, ShieldCheck, Database, Server, FileText, Share2, X, Check } from 'lucide-react';
import UpgradeModal from '../components/UpgradeModal';

interface ProfileProps {
  stats: UserStats;
  currentUser: User;
}

const Profile: React.FC<ProfileProps> = ({ stats, currentUser }) => {
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportText, setReportText] = useState('');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const isPremium = usageService.isPremium(currentUser);
  
  const handleLogout = () => {
      authService.logout();
      window.location.reload();
  };

  const handleGenerateReport = async () => {
      setIsGeneratingReport(true);
      setShowReportModal(true);
      const text = await generateParentReport(stats, currentUser.name);
      setReportText(text);
      setIsGeneratingReport(false);
  };

  const handleShareWhatsApp = () => {
      const url = `https://wa.me/?text=${encodeURIComponent(reportText)}`;
      window.open(url, '_blank');
  };

  return (
    <Layout title="PROFİLİM">
      <UpgradeModal isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} featureName="Pro Özellikler" />
      
      {/* PARENT REPORT MODAL */}
      {showReportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
                  <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
                      <div className="flex items-center gap-2">
                          <FileText size={20} className="text-blue-600" />
                          <h3 className="font-bold text-slate-800 dark:text-white">Veli Bilgilendirme Karnesi</h3>
                      </div>
                      <button onClick={() => setShowReportModal(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-500">
                          <X size={20} />
                      </button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950 font-serif text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                      {isGeneratingReport ? (
                          <div className="flex flex-col items-center justify-center h-48 space-y-4">
                              <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                              <p className="text-slate-500 font-sans text-xs animate-pulse">Yapay zeka analiz raporunu hazırlıyor...</p>
                          </div>
                      ) : (
                          <div className="whitespace-pre-wrap p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm">
                              {reportText}
                          </div>
                      )}
                  </div>

                  <div className="p-5 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900">
                      <button 
                        onClick={handleShareWhatsApp}
                        disabled={isGeneratingReport}
                        className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-95 disabled:opacity-50"
                      >
                          <Share2 size={18} /> WhatsApp ile Paylaş
                      </button>
                  </div>
              </div>
          </div>
      )}

      <div className="p-5 pb-24 space-y-6">
        
        {/* Header Profile Card */}
        <div className={`rounded-3xl p-6 shadow-soft border flex flex-col items-center text-center relative overflow-hidden ${currentUser.role === 'owner' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100'}`}>
          <div className={`absolute top-0 left-0 w-full h-20 ${currentUser.role === 'owner' ? 'bg-gradient-to-r from-red-900 to-slate-900' : 'bg-gradient-to-r from-blue-600 to-indigo-600'}`}></div>
          
          <div className="w-24 h-24 rounded-full p-1.5 shadow-lg relative z-10 -mt-2 bg-white/20 backdrop-blur-sm">
             <div className={`w-full h-full rounded-full flex items-center justify-center text-4xl overflow-hidden ${currentUser.role === 'owner' ? 'bg-slate-950 text-white border-2 border-red-600' : 'bg-slate-100'}`}>
                {currentUser.role === 'owner' ? <ShieldCheck size={40} className="text-red-500" /> : '🎓'}
             </div>
             {isPremium && currentUser.role !== 'owner' && (
                 <div className="absolute bottom-0 right-0 bg-orange-500 text-white p-1.5 rounded-full border-2 border-white shadow-sm">
                     <Crown size={14} fill="currentColor" />
                 </div>
             )}
          </div>
          
          <div className="mt-3">
              <h2 className={`text-xl font-bold ${currentUser.role === 'owner' ? 'text-white' : 'text-slate-800'}`}>{currentUser.name}</h2>
              <p className={`text-sm ${currentUser.role === 'owner' ? 'text-slate-400' : 'text-slate-500'}`}>@{currentUser.username}</p>
              <div className={`mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${currentUser.role === 'owner' ? 'bg-red-600 text-white shadow-lg shadow-red-900/50' : 'bg-slate-100 text-slate-600'}`}>
                  {currentUser.role === 'owner' ? <><Crown size={12} fill="currentColor"/> SİSTEM SAHİBİ</> : 
                   currentUser.role === 'student' ? (currentUser.examType || 'LGS') + ' Öğrencisi' : 
                   currentUser.role === 'pro_student' ? 'Pro Öğrenci' : currentUser.role}
              </div>
          </div>
        </div>

        {/* Subscription Status Card */}
        <div className={`rounded-3xl shadow-soft border overflow-hidden ${currentUser.role === 'owner' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
            <div className={`p-5 border-b flex justify-between items-center ${currentUser.role === 'owner' ? 'border-slate-700 bg-slate-800' : 'border-slate-50'}`}>
                <h3 className={`font-bold flex items-center gap-2 ${currentUser.role === 'owner' ? 'text-white' : 'text-slate-800'}`}>
                    <CreditCard size={18} className={currentUser.role === 'owner' ? 'text-red-500' : 'text-blue-500'} />
                    Yetki Durumu
                </h3>
                {currentUser.role === 'owner' ? (
                    <span className="text-[10px] bg-red-900/30 text-red-400 px-2 py-1 rounded-full font-bold uppercase tracking-wide border border-red-900/50">Admin</span>
                ) : isPremium ? (
                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-1 rounded-full font-bold uppercase tracking-wide">Aktif</span>
                ) : (
                    <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-1 rounded-full font-bold uppercase tracking-wide">Ücretsiz</span>
                )}
            </div>
            
            <div className="p-5">
                {currentUser.role === 'owner' ? (
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-slate-900 text-red-500 rounded-2xl flex items-center justify-center border border-slate-700 shadow-inner">
                                <Database size={24} />
                            </div>
                            <div>
                                <p className="font-bold text-white">Sınırsız Erişim</p>
                                <p className="text-xs text-slate-400">
                                    Tam sistem kontrolü ve yönetim yetkisi.
                                </p>
                            </div>
                        </div>
                        <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-700 flex items-center gap-3">
                            <Server size={16} className="text-green-500" />
                            <span className="text-xs text-slate-300">Sunucu Durumu: <strong>Normal</strong></span>
                        </div>
                    </div>
                ) : isPremium ? (
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center">
                                <Crown size={24} fill="currentColor" />
                            </div>
                            <div>
                                <p className="font-bold text-slate-800">Pro Paket</p>
                                <p className="text-xs text-slate-500">
                                    Bitiş: {currentUser.subscriptionEndDate ? new Date(currentUser.subscriptionEndDate).toLocaleDateString('tr-TR') : 'Sınırsız'}
                                </p>
                            </div>
                        </div>
                        <button className="w-full py-3 border border-slate-200 rounded-xl text-slate-600 text-sm font-bold hover:bg-slate-50">
                            Aboneliği Yönet
                        </button>
                    </div>
                ) : (
                    <div className="text-center">
                        <p className="text-sm text-slate-600 mb-4">
                            Şu an <strong>Ücretsiz Paket</strong> kullanıyorsunuz. Sınırsız erişim için Pro'ya geçin.
                        </p>
                        <button 
                            onClick={() => setShowUpgrade(true)}
                            className="w-full py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-bold shadow-lg shadow-orange-200 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                        >
                            <Crown size={18} fill="currentColor" />
                            PRO'YA YÜKSELT
                        </button>
                    </div>
                )}
            </div>
        </div>

        {/* Parent Portal Action */}
        {currentUser.role !== 'owner' && (
            <div 
                onClick={handleGenerateReport}
                className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-soft cursor-pointer group hover:border-blue-200 transition-all"
            >
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
                            <FileText size={24} />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-white">Veli Karnesi Oluştur</h3>
                            <p className="text-xs text-slate-500">Gelişim raporunu yapay zeka ile hazırla ve paylaş.</p>
                        </div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-700 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500">
                        <Share2 size={16} />
                    </div>
                </div>
            </div>
        )}

        {/* Stats Grid - Hide for Owner as they don't solve questions usually */}
        {currentUser.role !== 'owner' && (
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-soft flex flex-col items-center text-center">
                    <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mb-2">
                        <Award size={20} />
                    </div>
                    <span className="text-2xl font-black text-slate-800">{stats.points}</span>
                    <span className="text-xs text-slate-400 font-bold uppercase">Toplam Puan</span>
                </div>
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-soft flex flex-col items-center text-center">
                    <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mb-2">
                        <Clock size={20} />
                    </div>
                    <span className="text-2xl font-black text-slate-800">{stats.streak}</span>
                    <span className="text-xs text-slate-400 font-bold uppercase">Gün Seri</span>
                </div>
            </div>
        )}

        {/* Settings List */}
        <div className={`rounded-3xl border shadow-soft overflow-hidden ${currentUser.role === 'owner' ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-100'}`}>
            <div className={`divide-y ${currentUser.role === 'owner' ? 'divide-slate-700' : 'divide-slate-50'}`}>
                <button className={`w-full p-4 flex items-center justify-between transition-colors text-left group ${currentUser.role === 'owner' ? 'hover:bg-slate-700' : 'hover:bg-slate-50'}`}>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg transition-colors ${currentUser.role === 'owner' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500 group-hover:text-blue-600 group-hover:bg-blue-50'}`}>
                            <Settings size={18} />
                        </div>
                        <span className={`text-sm font-medium ${currentUser.role === 'owner' ? 'text-slate-200' : 'text-slate-700'}`}>Uygulama Ayarları</span>
                    </div>
                    <span className="text-slate-300">→</span>
                </button>
                <button className={`w-full p-4 flex items-center justify-between transition-colors text-left group ${currentUser.role === 'owner' ? 'hover:bg-slate-700' : 'hover:bg-slate-50'}`}>
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg transition-colors ${currentUser.role === 'owner' ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-500 group-hover:text-blue-600 group-hover:bg-blue-50'}`}>
                            <Shield size={18} />
                        </div>
                        <span className={`text-sm font-medium ${currentUser.role === 'owner' ? 'text-slate-200' : 'text-slate-700'}`}>Gizlilik ve Güvenlik</span>
                    </div>
                    <span className="text-slate-300">→</span>
                </button>
                <button onClick={handleLogout} className="w-full p-4 flex items-center justify-between hover:bg-red-50 transition-colors text-left group">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-50 rounded-lg text-red-500 group-hover:bg-red-100 transition-colors">
                            <LogOut size={18} />
                        </div>
                        <span className="text-sm font-medium text-red-600">Çıkış Yap</span>
                    </div>
                </button>
            </div>
        </div>

      </div>
    </Layout>
  );
};

export default Profile;
