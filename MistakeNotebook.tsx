
import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import { User, MistakeRecord } from '../types';
import { analyzeMistake } from '../services/geminiService';
import { Camera, Upload, Trash2, Calendar, BookOpen, AlertTriangle, CheckCircle, Search, RefreshCw, X, GraduationCap } from 'lucide-react';

interface MistakeNotebookProps {
    currentUser: User;
    onStartLesson?: (topic: string) => void;
}

const MistakeNotebook: React.FC<MistakeNotebookProps> = ({ currentUser, onStartLesson }) => {
    const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<{subject: string, topic: string, advice: string} | null>(null);
    const [userNote, setUserNote] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load mistakes
    useEffect(() => {
        const saved = localStorage.getItem(`mistakes_${currentUser.id}`);
        if (saved) setMistakes(JSON.parse(saved));
    }, [currentUser.id]);

    const saveMistakes = (newMistakes: MistakeRecord[]) => {
        setMistakes(newMistakes);
        localStorage.setItem(`mistakes_${currentUser.id}`, JSON.stringify(newMistakes));
    };

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate size (max 500kb for localStorage safety, ideally should be cloud)
            if (file.size > 500 * 1024) {
                alert("Resim boyutu çok büyük (Max 500KB).");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64 = reader.result as string;
                setSelectedImage(base64);
                
                // Auto Analyze
                setAnalyzing(true);
                const analysis = await analyzeMistake(base64.split(',')[1]);
                setAnalysisResult(analysis);
                setAnalyzing(false);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = () => {
        if (!selectedImage || !analysisResult) return;

        const newRecord: MistakeRecord = {
            id: Date.now().toString(),
            studentId: currentUser.id,
            image: selectedImage,
            subject: analysisResult.subject,
            topic: analysisResult.topic,
            notes: userNote || analysisResult.advice,
            createdAt: new Date().toISOString(),
            reviewCount: 0,
            nextReviewDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // Review in 3 days
            status: 'pending'
        };

        saveMistakes([newRecord, ...mistakes]);
        setIsAdding(false);
        setSelectedImage(null);
        setAnalysisResult(null);
        setUserNote('');
    };

    const handleDelete = (id: string) => {
        if(confirm('Bu soruyu defterden silmek istediğine emin misin?')) {
            saveMistakes(mistakes.filter(m => m.id !== id));
        }
    };

    const handleMarkLearned = (id: string) => {
        saveMistakes(mistakes.map(m => m.id === id ? { ...m, status: 'learned' } : m));
    };

    // Filter logic
    const pendingMistakes = mistakes.filter(m => m.status === 'pending');
    const learnedMistakes = mistakes.filter(m => m.status === 'learned');

    return (
        <Layout title="HATA DEFTERİ" subtitle="Yanlışlarından Öğren">
            <div className="p-5 pb-24 space-y-6">
                
                {/* Header Action */}
                <div className="bg-gradient-to-r from-red-500 to-orange-500 p-6 rounded-3xl text-white shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    <div className="relative z-10">
                        <h2 className="text-xl font-bold mb-2">Akıllı Hata Analizi</h2>
                        <p className="text-red-100 text-sm mb-4">Yanlış yaptığın soruları yükle, Yapay Zeka analiz etsin ve sana tekrar ettirsin.</p>
                        <button 
                            onClick={() => setIsAdding(true)}
                            className="bg-white text-red-600 px-6 py-3 rounded-xl font-bold text-sm shadow-md flex items-center gap-2 hover:bg-red-50 transition-colors"
                        >
                            <Camera size={18} /> Soru Fotoğrafı Yükle
                        </button>
                    </div>
                </div>

                {/* ADD MODAL */}
                {isAdding && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-3xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
                            <button onClick={() => setIsAdding(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={24} /></button>
                            
                            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Yeni Soru Ekle</h3>
                            
                            {!selectedImage ? (
                                <div 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl p-10 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"
                                >
                                    <Upload size={40} className="mb-2" />
                                    <p className="font-bold">Fotoğraf Seç veya Çek</p>
                                    <input type="file" ref={fileInputRef} onChange={handleImageSelect} accept="image/*" className="hidden" />
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="relative rounded-xl overflow-hidden max-h-60 bg-slate-100 flex justify-center">
                                        <img src={selectedImage} alt="Selected" className="h-full object-contain" />
                                    </div>

                                    {analyzing ? (
                                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3 text-blue-700 animate-pulse">
                                            <RefreshCw size={20} className="animate-spin" />
                                            <span className="font-bold">AI Soruyu Analiz Ediyor...</span>
                                        </div>
                                    ) : analysisResult ? (
                                        <div className="bg-green-50 border border-green-100 p-4 rounded-xl space-y-2">
                                            <div className="flex gap-2">
                                                <span className="bg-white border border-green-200 text-green-700 px-2 py-1 rounded text-xs font-bold">{analysisResult.subject}</span>
                                                <span className="bg-white border border-green-200 text-green-700 px-2 py-1 rounded text-xs font-bold">{analysisResult.topic}</span>
                                            </div>
                                            <p className="text-sm text-green-800 italic">" {analysisResult.advice} "</p>
                                        </div>
                                    ) : null}

                                    <div>
                                        <label className="text-xs font-bold text-slate-400 ml-1">Senin Notun</label>
                                        <input 
                                            type="text" 
                                            value={userNote}
                                            onChange={e => setUserNote(e.target.value)}
                                            placeholder="Örn: İşlem hatası yaptım..."
                                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-red-400 mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                        />
                                    </div>

                                    <button 
                                        onClick={handleSave}
                                        disabled={analyzing}
                                        className="w-full py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                                    >
                                        Deftere Kaydet
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* TABS */}
                <div className="space-y-6">
                    {/* Pending Review Section */}
                    <div>
                        <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
                            <AlertTriangle size={18} className="text-orange-500" />
                            Tekrar Bekleyenler ({pendingMistakes.length})
                        </h3>
                        
                        {pendingMistakes.length === 0 ? (
                            <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700">
                                <BookOpen size={32} className="text-slate-300 mx-auto mb-2" />
                                <p className="text-slate-500 text-sm">Harika! Tekrar etmen gereken soru yok.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {pendingMistakes.map(mistake => (
                                    <div key={mistake.id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden group">
                                        <div className="h-40 bg-slate-100 relative overflow-hidden">
                                            <img src={mistake.image} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                            <div className="absolute top-2 left-2 flex gap-1">
                                                <span className="bg-black/50 backdrop-blur-md text-white px-2 py-1 rounded text-[10px] font-bold">{mistake.subject}</span>
                                            </div>
                                        </div>
                                        <div className="p-4">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{mistake.topic}</span>
                                                <span className="text-[10px] text-slate-400">{new Date(mistake.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-sm text-slate-700 dark:text-slate-300 mb-4 line-clamp-2">{mistake.notes}</p>
                                            
                                            {onStartLesson && (
                                                <button 
                                                    onClick={() => onStartLesson(mistake.topic)}
                                                    className="w-full mb-2 bg-indigo-50 text-indigo-600 py-2 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center gap-1"
                                                >
                                                    <GraduationCap size={14} /> Konuyu Anlat
                                                </button>
                                            )}

                                            <div className="flex gap-2">
                                                <button onClick={() => handleMarkLearned(mistake.id)} className="flex-1 bg-green-50 text-green-700 py-2 rounded-lg text-xs font-bold hover:bg-green-100 transition-colors flex items-center justify-center gap-1">
                                                    <CheckCircle size={14} /> Öğrendim
                                                </button>
                                                <button onClick={() => handleDelete(mistake.id)} className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-red-500 hover:bg-red-50 transition-colors">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Learned Section (Collapsible or simple list) */}
                    {learnedMistakes.length > 0 && (
                        <div className="opacity-70">
                            <h3 className="font-bold text-slate-500 mb-3 flex items-center gap-2 text-sm uppercase tracking-wide">
                                <CheckCircle size={16} />
                                Öğrenilenler ({learnedMistakes.length})
                            </h3>
                            <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar">
                                {learnedMistakes.map(mistake => (
                                    <div key={mistake.id} className="w-40 shrink-0 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                                        <div className="h-24 rounded-lg bg-white overflow-hidden mb-2 relative">
                                            <img src={mistake.image} className="w-full h-full object-cover opacity-50 grayscale" />
                                            <div className="absolute inset-0 flex items-center justify-center">
                                                <CheckCircle className="text-green-500 drop-shadow-md" size={24} />
                                            </div>
                                        </div>
                                        <p className="text-[10px] font-bold text-slate-500 truncate">{mistake.topic}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
};

export default MistakeNotebook;
