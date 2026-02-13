
import React, { useState, useEffect, useRef, useMemo } from 'react';
import Layout from '../components/Layout';
import { User, MistakeRecord } from '../types';
import { analyzeMistake } from '../services/geminiService';
import { Camera, Upload, Trash2, Calendar, BookOpen, AlertTriangle, CheckCircle, Search, RefreshCw, X, GraduationCap, PieChart, List, Lightbulb, Layers, Sparkles, ArrowRight, MessageCircle, ZoomIn } from 'lucide-react';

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
    const [viewMode, setViewMode] = useState<'list' | 'analysis'>('list');
    const [inspectedImage, setInspectedImage] = useState<string | null>(null);
    
    // Lesson Modal State
    const [lessonModalOpen, setLessonModalOpen] = useState(false);
    const [lessonTopic, setLessonTopic] = useState('');
    const [lessonDetail, setLessonDetail] = useState('');
    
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
            if (file.size > 500 * 1024) {
                alert("Resim boyutu çok büyük (Max 500KB).");
                return;
            }
            const reader = new FileReader();
            reader.onloadend = async () => {
                const base64 = reader.result as string;
                setSelectedImage(base64);
                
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
            nextReviewDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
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

    const openLessonModal = (topic: string) => {
        setLessonTopic(topic);
        setLessonDetail('');
        setLessonModalOpen(true);
    };

    const startConfiguredLesson = () => {
        if (onStartLesson && lessonTopic) {
            const finalQuery = lessonDetail 
                ? `${lessonTopic} konusu. Özellikle şu kısma odaklan: ${lessonDetail}`
                : lessonTopic;
            onStartLesson(finalQuery);
            setLessonModalOpen(false);
        }
    };

    const pendingMistakes = mistakes.filter(m => m.status === 'pending');
    const learnedMistakes = mistakes.filter(m => m.status === 'learned');

    const groupedMistakes = useMemo(() => {
        const groups: Record<string, { subject: string, topic: string, total: number, learned: number, records: MistakeRecord[] }> = {};
        mistakes.forEach(m => {
            const key = `${m.subject}-${m.topic}`;
            if (!groups[key]) {
                groups[key] = { subject: m.subject, topic: m.topic, total: 0, learned: 0, records: [] };
            }
            groups[key].total += 1;
            if (m.status === 'learned') groups[key].learned += 1;
            groups[key].records.push(m);
        });
        return Object.values(groups).sort((a, b) => b.total - a.total);
    }, [mistakes]);

    return (
        <Layout title="HATA DEFTERİ" subtitle="Yanlışlarından Öğren">
            
            {/* IMAGE INSPECTION LIGHTBOX */}
            {inspectedImage && (
                <div className="fixed inset-0 z-[100] bg-black/95 flex flex-col items-center justify-center p-4 animate-in fade-in duration-200">
                    <button onClick={() => setInspectedImage(null)} className="absolute top-6 right-6 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white z-[110] transition-colors"><X size={24} /></button>
                    <div className="w-full h-full flex items-center justify-center p-4">
                        <img src={inspectedImage} alt="Inspect" className="max-w-full max-h-full object-contain rounded-lg shadow-2xl animate-in zoom-in-95 duration-300" />
                    </div>
                </div>
            )}

            {/* LESSON SETUP MODAL */}
            {lessonModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white dark:bg-slate-800 w-full max-w-sm rounded-3xl shadow-2xl p-6 relative">
                        <button onClick={() => setLessonModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={24} /></button>
                        <div className="flex items-center gap-3 mb-4 text-indigo-600 dark:text-indigo-400"><Sparkles size={24} /><h3 className="text-lg font-bold">Ders Başlatılıyor</h3></div>
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-400 ml-1">Çalışılacak Konu</label>
                                <input type="text" value={lessonTopic} onChange={(e) => setLessonTopic(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold text-slate-800 dark:text-white outline-none focus:border-indigo-400" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-400 ml-1">Özel Odak Noktası (İsteğe Bağlı)</label>
                                <textarea value={lessonDetail} onChange={(e) => setLessonDetail(e.target.value)} placeholder="Örn: Sadece formülleri anlat, veya bol örnek çöz..." className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm h-24 resize-none outline-none focus:border-indigo-400 text-slate-800 dark:text-slate-200"></textarea>
                            </div>
                            <button onClick={startConfiguredLesson} className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"><MessageCircle size={18} /> Roboyla Dersi Başlat</button>
                        </div>
                    </div>
                </div>
            )}

            <div className="p-5 pb-24 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gradient-to-r from-red-500 to-orange-500 p-5 rounded-3xl text-white shadow-lg relative overflow-hidden flex flex-col justify-between">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                        <div className="relative z-10">
                            <h2 className="text-lg font-bold mb-1">Yeni Hata Ekle</h2>
                            <p className="text-red-100 text-xs mb-3">Yanlış yaptığın soruyu yükle.</p>
                            <button onClick={() => setIsAdding(true)} className="bg-white text-red-600 px-4 py-2 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 hover:bg-red-50 transition-colors w-fit"><Camera size={16} /> Fotoğraf Çek / Yükle</button>
                        </div>
                    </div>
                    <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-5 rounded-3xl text-white shadow-lg relative overflow-hidden flex flex-col justify-between">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                        <div className="relative z-10">
                            <h2 className="text-lg font-bold mb-1">Konu Anlatımı İste</h2>
                            <p className="text-indigo-100 text-xs mb-3">Listede olmayan bir konu mu var?</p>
                            <button onClick={() => openLessonModal('')} className="bg-white text-indigo-600 px-4 py-2 rounded-xl font-bold text-xs shadow-md flex items-center gap-2 hover:bg-indigo-50 transition-colors w-fit"><Sparkles size={16} /> Serbest Konu Çalış</button>
                        </div>
                    </div>
                </div>

                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                    <button onClick={() => setViewMode('list')} className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${viewMode === 'list' ? 'bg-white dark:bg-slate-700 shadow text-slate-800 dark:text-white' : 'text-slate-500'}`}><List size={16} /> Liste Görünümü</button>
                    <button onClick={() => setViewMode('analysis')} className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all ${viewMode === 'analysis' ? 'bg-white dark:bg-slate-700 shadow text-slate-800 dark:text-white' : 'text-slate-500'}`}><PieChart size={16} /> Konu Analizi</button>
                </div>

                {isAdding && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
                        <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-3xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto">
                            <button onClick={() => setIsAdding(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={24} /></button>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-4">Yeni Soru Ekle</h3>
                            {!selectedImage ? (
                                <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl p-10 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer transition-colors"><Upload size={40} className="mb-2" /><p className="font-bold">Fotoğraf Seç veya Çek</p><input type="file" ref={fileInputRef} onChange={handleImageSelect} accept="image/*" className="hidden" /></div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="relative rounded-xl overflow-hidden max-h-60 bg-slate-100 flex justify-center"><img src={selectedImage} alt="Selected" className="h-full object-contain" /></div>
                                    {analyzing ? (
                                        <div className="p-4 bg-blue-50 border border-blue-100 rounded-xl flex items-center gap-3 text-blue-700 animate-pulse"><RefreshCw size={20} className="animate-spin" /><span className="font-bold">AI Soruyu Analiz Ediyor...</span></div>
                                    ) : analysisResult ? (
                                        <div className="bg-green-50 border border-green-100 p-4 rounded-xl space-y-2"><div className="flex gap-2"><span className="bg-white border border-green-200 text-green-700 px-2 py-1 rounded text-xs font-bold">{analysisResult.subject}</span><span className="bg-white border border-green-200 text-green-700 px-2 py-1 rounded text-xs font-bold">{analysisResult.topic}</span></div><p className="text-sm text-green-800 italic">" {analysisResult.advice} "</p></div>
                                    ) : null}
                                    <div><label className="text-xs font-bold text-slate-400 ml-1">Senin Notun</label><input type="text" value={userNote} onChange={e => setUserNote(e.target.value)} placeholder="Örn: İşlem hatası yaptım..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-red-400 mt-1 dark:bg-slate-700 dark:border-slate-600 dark:text-white" /></div>
                                    <button onClick={handleSave} disabled={analyzing} className="w-full py-3 bg-red-600 text-white rounded-xl font-bold shadow-lg hover:bg-red-700 transition-colors disabled:opacity-50">Deftere Kaydet</button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {viewMode === 'list' ? (
                    <div className="space-y-6 animate-in fade-in slide-in-from-left-4">
                        <div>
                            <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2"><AlertTriangle size={18} className="text-orange-500" /> Tekrar Bekleyenler ({pendingMistakes.length})</h3>
                            {pendingMistakes.length === 0 ? (
                                <div className="p-8 text-center bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700"><BookOpen size={32} className="text-slate-300 mx-auto mb-2" /><p className="text-slate-500 text-sm">Harika! Tekrar etmen gereken soru yok.</p></div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {pendingMistakes.map(mistake => (
                                        <div key={mistake.id} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden group">
                                            <div className="h-40 bg-slate-100 relative overflow-hidden cursor-pointer" onClick={() => setInspectedImage(mistake.image)}>
                                                <img src={mistake.image} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                                                <div className="absolute top-2 left-2 flex gap-1"><span className="bg-black/50 backdrop-blur-md text-white px-2 py-1 rounded text-[10px] font-bold">{mistake.subject}</span></div>
                                                <div className="absolute bottom-2 right-2 p-1.5 bg-black/40 backdrop-blur-sm rounded-lg text-white opacity-0 group-hover:opacity-100 transition-opacity"><ZoomIn size={14} /></div>
                                            </div>
                                            <div className="p-4">
                                                <div className="flex justify-between items-start mb-2"><span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">{mistake.topic}</span><span className="text-[10px] text-slate-400">{new Date(mistake.createdAt).toLocaleDateString()}</span></div>
                                                <p className="text-sm text-slate-700 dark:text-slate-300 mb-4 line-clamp-2">{mistake.notes}</p>
                                                {onStartLesson && <button onClick={() => openLessonModal(mistake.topic)} className="w-full mb-2 bg-indigo-50 text-indigo-600 py-2 rounded-lg text-xs font-bold hover:bg-indigo-100 transition-colors flex items-center justify-center gap-1"><GraduationCap size={14} /> Konuyu Anlat</button>}
                                                <div className="flex gap-2"><button onClick={() => handleMarkLearned(mistake.id)} className="flex-1 bg-green-50 text-green-700 py-2 rounded-lg text-xs font-bold hover:bg-green-100 transition-colors flex items-center justify-center gap-1"><CheckCircle size={14} /> Öğrendim</button><button onClick={() => handleDelete(mistake.id)} className="p-2 bg-slate-50 text-slate-400 rounded-lg hover:text-red-500 hover:bg-red-50 transition-colors"><Trash2 size={16} /></button></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {learnedMistakes.length > 0 && (
                            <div className="opacity-70">
                                <h3 className="font-bold text-slate-500 mb-3 flex items-center gap-2 text-sm uppercase tracking-wide"><CheckCircle size={16} /> Öğrenilenler ({learnedMistakes.length})</h3>
                                <div className="flex overflow-x-auto gap-3 pb-2 no-scrollbar">
                                    {learnedMistakes.map(mistake => (
                                        <div key={mistake.id} className="w-40 shrink-0 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 p-2">
                                            <div className="h-24 rounded-lg bg-white overflow-hidden mb-2 relative cursor-pointer" onClick={() => setInspectedImage(mistake.image)}>
                                                <img src={mistake.image} className="w-full h-full object-cover opacity-50 grayscale" />
                                                <div className="absolute inset-0 flex items-center justify-center"><CheckCircle className="text-green-500 drop-shadow-md" size={24} /></div>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-500 truncate">{mistake.topic}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4">
                        {groupedMistakes.length === 0 ? (
                            <div className="text-center py-12"><Layers size={48} className="text-slate-200 mx-auto mb-3" /><p className="text-slate-400 font-medium text-sm">Analiz için henüz yeterli veri yok.</p></div>
                        ) : (
                            groupedMistakes.map((group, idx) => (
                                <div key={idx} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm">
                                    <div className="flex justify-between items-start mb-4">
                                        <div><div className="flex items-center gap-2 mb-1"><span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">{group.subject}</span>{group.total - group.learned > 3 && <span className="bg-red-100 text-red-600 text-[9px] px-1.5 py-0.5 rounded font-bold">ZAYIF KONU</span>}</div><h3 className="font-bold text-slate-800 dark:text-white text-lg">{group.topic}</h3></div>
                                        <div className="text-right"><div className="text-2xl font-black text-slate-800 dark:text-white">{group.total}</div><div className="text-[9px] text-slate-400 uppercase">Toplam Hata</div></div>
                                    </div>
                                    <div className="mb-4">
                                        <div className="flex justify-between text-xs mb-1"><span className="text-green-600 font-bold">{group.learned} Öğrenildi</span><span className="text-orange-500 font-bold">{group.total - group.learned} Tekrar Gerekli</span></div>
                                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden flex"><div className="bg-green-500 h-full" style={{ width: `${(group.learned / group.total) * 100}%` }}></div><div className="bg-orange-400 h-full" style={{ width: `${((group.total - group.learned) / group.total) * 100}%` }}></div></div>
                                    </div>
                                    <div className="bg-yellow-50 dark:bg-yellow-900/10 p-3 rounded-xl border border-yellow-100 dark:border-yellow-900/30 flex gap-3"><Lightbulb size={20} className="text-yellow-600 shrink-0 mt-0.5" /><div><p className="text-xs font-bold text-yellow-700 dark:text-yellow-500 mb-1">Çalışma Tavsiyesi</p><p className="text-xs text-yellow-800 dark:text-yellow-200 leading-relaxed italic">"{group.records[0]?.notes || 'Bu konudaki kavramları tekrar gözden geçir ve bol bol örnek soru çöz.'}"</p></div></div>
                                    {onStartLesson && <button onClick={() => openLessonModal(group.topic)} className="w-full mt-4 py-2 border border-slate-200 dark:border-slate-600 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center justify-center gap-2"><GraduationCap size={14} /> Bu Konuyu AI ile Çalış</button>}
                                </div>
                            ))
                        )}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default MistakeNotebook;
