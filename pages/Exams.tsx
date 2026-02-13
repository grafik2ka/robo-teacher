
import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import { Question, Subject, QuizResult, PastExamResult } from '../types';
import { generateLGSQuiz } from '../services/geminiService';
import { usageService } from '../services/usageService';
import { authService } from '../services/authService';
import { Play, AlertCircle, RefreshCw, Award, BookOpenCheck, Check, BrainCircuit, ChevronDown, ChevronUp, FileWarning, Layers, FileText, History, Calendar, Trash2, Lock, ArrowRight, Timer, Clock, GraduationCap, Mic } from 'lucide-react';
import UpgradeModal from '../components/UpgradeModal';
import MathText from '../components/MathText';

interface ExamsProps {
  onCreatePlan?: (weakTopics: string[]) => void;
  onStartLesson?: (topic: string) => void;
  onStartLiveLesson?: (topic: string) => void; 
}

// LGS & YKS TOPICS
const LGS_TOPICS: Record<string, string[]> = {
    [Subject.MATH]: ["Çarpanlar ve Katlar", "Üslü İfadeler", "Kareköklü İfadeler", "Veri Analizi", "Cebirsel İfadeler", "Doğrusal Denklemler", "Eşitsizlikler", "Üçgenler", "Dönüşüm Geometrisi", "Geometrik Cisimler"],
    [Subject.SCIENCE]: ["Mevsimler ve İklim", "DNA ve Genetik Kod", "Basınç", "Madde ve Endüstri", "Basit Makineler", "Enerji Dönüşümleri", "Elektrik Yükleri"],
    [Subject.TURKISH]: ["Sözcükte Anlam", "Cümlede Anlam", "Paragrafta Anlam", "Sözel Mantık", "Fiilimsiler", "Cümlenin Ögeleri", "Yazım Kuralları", "Noktalama İşaretleri"],
    [Subject.HISTORY]: ["Bir Kahraman Doğuyor", "Milli Uyanış", "Ya İstiklal Ya Ölüm", "Atatürkçülük", "Demokratikleşme Çabaları"],
    [Subject.ENGLISH]: ["Friendship", "Teen Life", "In The Kitchen", "On The Phone", "The Internet", "Adventures", "Tourism", "Chores", "Science", "Natural Forces"],
    [Subject.RELIGION]: ["Kader İnancı", "Zekat ve Sadaka", "Din ve Hayat", "Hz. Muhammed'in Örnekliği", "Kur'an-ı Kerim"]
};

const YKS_TOPICS: Record<string, string[]> = {
    [Subject.MATH]: ["Temel Kavramlar", "Sayı Basamakları", "Bölme-Bölünebilme", "EBOB-EKOK", "Rasyonel Sayılar", "Denklemler", "Mutlak Değer", "Üslü-Köklü Sayılar", "Problemler", "Mantık", "Kümeler", "Fonksiyonlar", "Polinomlar", "2. Dereceden Denklemler", "Trigonometri", "Limit", "Türev", "İntegral"],
    [Subject.TURKISH]: ["Sözcükte Anlam", "Cümlede Anlam", "Paragraf", "Ses Bilgisi", "Yazım Kuralları", "Noktalama İşaretleri", "Sözcük Türleri", "Cümlenin Ögeleri"],
    [Subject.PHYSICS]: ["Fizik Bilimine Giriş", "Madde ve Özellikleri", "Hareket ve Kuvvet", "İş, Güç, Enerji", "Isı ve Sıcaklık", "Elektrostatik", "Optik", "Dalgalar", "Çembersel Hareket", "Atom Fiziği"],
    [Subject.CHEMISTRY]: ["Kimya Bilimi", "Atom ve Periyodik Sistem", "Kimyasal Türler Arası Etkileşimler", "Maddenin Halleri", "Asitler, Bazlar ve Tuzlar", "Karışımlar", "Kimyasal Hesaplamalar", "Organik Kimya"],
    [Subject.BIOLOGY]: ["Yaşam Bilimi Biyoloji", "Hücre", "Canlıların Sınıflandırılması", "Hücre Bölünmeleri", "Kalıtım", "Ekosistem Ekolojisi", "İnsan Fizyolojisi", "Bitki Biyolojisi"],
    [Subject.LITERATURE]: ["İslamiyet Öncesi Türk Edebiyatı", "Halk Edebiyatı", "Divan Edebiyatı", "Tanzimat Edebiyatı", "Servet-i Fünun", "Milli Edebiyat", "Cumhuriyet Dönemi"],
    [Subject.HISTORY]: ["Tarih Bilimine Giriş", "İlk Çağ Uygarlıkları", "İslam Tarihi", "Türk-İslam Devletleri", "Osmanlı Devleti", "İnkılap Tarihi"],
    [Subject.GEOGRAPHY]: ["Doğa ve İnsan", "Dünya'nın Şekli ve Hareketleri", "İklim Bilgisi", "Yer'in Şekillenmesi", "Nüfus ve Yerleşme", "Türkiye Coğrafyası"]
};

const Exams: React.FC<ExamsProps> = ({ onCreatePlan, onStartLesson, onStartLiveLesson }) => {
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  const [step, setStep] = useState<'setup' | 'quiz' | 'result'>('setup');
  const [examMode, setExamMode] = useState<'subject' | 'general'>('subject');
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.MATH);
  const [selectedTopic, setSelectedTopic] = useState<string>('Karışık');
  const [difficulty, setDifficulty] = useState<'Kolay' | 'Orta' | 'Zor'>('Orta');
  const [isLoading, setIsLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [history, setHistory] = useState<PastExamResult[]>([]);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  
  const startTimeRef = useRef<number>(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const isMounted = useRef(true);

  const currentUser = authService.getCurrentUser();
  const examType = currentUser?.examType || 'LGS';
  const grade = currentUser?.grade?.replace(/\D/g, '') || (examType === 'YKS' ? '12' : '8');
  
  const TOPICS = examType === 'YKS' ? YKS_TOPICS : LGS_TOPICS;
  const AVAILABLE_SUBJECTS = examType === 'YKS' 
    ? [Subject.MATH, Subject.TURKISH, Subject.PHYSICS, Subject.CHEMISTRY, Subject.BIOLOGY, Subject.LITERATURE, Subject.HISTORY, Subject.GEOGRAPHY]
    : [Subject.MATH, Subject.SCIENCE, Subject.TURKISH, Subject.HISTORY, Subject.ENGLISH, Subject.RELIGION];

  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    if (!AVAILABLE_SUBJECTS.includes(selectedSubject)) {
        setSelectedSubject(AVAILABLE_SUBJECTS[0]);
    }
  }, [examType]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('exam_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  useEffect(() => {
      let interval: any;
      if (step === 'quiz') {
          interval = setInterval(() => {
              if (isMounted.current) {
                  setElapsedTime(Math.floor((Date.now() - startTimeRef.current) / 1000));
              }
          }, 1000);
      }
      return () => clearInterval(interval);
  }, [step]);

  const saveToHistory = (result: QuizResult) => {
      const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
      
      const newRecord: PastExamResult = {
          id: Date.now().toString(),
          date: new Date().toISOString(),
          subject: examMode === 'general' ? 'Genel Deneme' : selectedSubject,
          type: examMode,
          score: result.score,
          correctCount: result.correctCount,
          totalQuestions: result.totalQuestions,
          duration: duration 
      };
      const updatedHistory = [newRecord, ...history];
      setHistory(updatedHistory);
      localStorage.setItem('exam_history', JSON.stringify(updatedHistory));
  };

  const startQuiz = async () => {
    if (!usageService.checkLimit('quiz')) { setShowUpgradeModal(true); return; }
    
    setIsLoading(true);
    setGenerationError(null);
    
    const subjectToGenerate = examMode === 'general' ? Subject.GENERAL : selectedSubject;
    const topicToGenerate = (examMode === 'subject' && selectedTopic !== 'Karışık') ? selectedTopic : undefined;
    
    try {
        const generatedQuestions = await generateLGSQuiz(subjectToGenerate, difficulty, topicToGenerate, grade);
        
        if (isMounted.current) {
            if (generatedQuestions && generatedQuestions.length > 0) {
                usageService.incrementUsage('quiz');
                setQuestions(generatedQuestions);
                setUserAnswers(new Array(generatedQuestions.length).fill(null));
                setCurrentQuestionIndex(0);
                setStep('quiz');
                startTimeRef.current = Date.now(); 
                setElapsedTime(0);
            } else {
                setGenerationError("Yapay zeka bağlantısında sorun oluştu. Lütfen tekrar deneyin.");
            }
        }
    } catch (e) {
        if (isMounted.current) {
            setGenerationError("Bir hata oluştu. Lütfen tekrar deneyin.");
        }
    } finally {
        if (isMounted.current) setIsLoading(false);
    }
  };

  const handleAnswer = (optionIndex: number) => {
    if (showExplanation) return; 
    const newAnswers = [...userAnswers];
    newAnswers[currentQuestionIndex] = optionIndex;
    setUserAnswers(newAnswers);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    setShowExplanation(false);
    if (currentQuestionIndex < (questions?.length || 0) - 1) setCurrentQuestionIndex(prev => prev + 1);
    else {
      const totalQs = questions?.length || 1;
      const correctCount = userAnswers.reduce((acc, ans, idx) => {
        if (questions && questions[idx] && ans === questions[idx].correctAnswerIndex) {
            return (acc || 0) + 1;
        }
        return acc;
      }, 0) || 0;
      
      const result = { 
          totalQuestions: totalQs, 
          correctCount: correctCount, 
          score: Math.round((correctCount / totalQs) * 100) 
      };
      saveToHistory(result);
      setStep('result');
    }
  };

  const formatDuration = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m}dk ${s}sn`;
  };

  if (step === 'setup') {
    const remainingQuizzes = usageService.getRemaining('quiz');
    return (
      <Layout title={`${grade}. SINIF`} subtitle="Kendini Test Et">
        <UpgradeModal isOpen={showUpgradeModal} onClose={() => setShowUpgradeModal(false)} featureName="Sınav Oluşturma" />
        <div className="p-6 flex flex-col min-h-full pb-20 space-y-6">
          <div className="flex justify-center py-2 relative">
            <div className="bg-white dark:bg-slate-800 p-6 rounded-full shadow-card border border-slate-50 dark:border-slate-700"><BookOpenCheck size={42} className="text-blue-500" /></div>
            {remainingQuizzes < 999 && (<div className="absolute top-0 right-0 left-0 flex justify-center mt-20"><button onClick={() => setShowUpgradeModal(true)} className="text-[10px] bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-orange-600 hover:border-orange-200 px-3 py-1 rounded-full font-bold shadow-sm transition-colors">Kalan Hakkın: {remainingQuizzes}</button></div>)}
          </div>
          
          {generationError && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl text-sm font-medium flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                  <AlertCircle size={20} className="shrink-0" />
                  {generationError}
              </div>
          )}

          <div className="flex p-1 bg-slate-200 dark:bg-slate-800 rounded-xl">
              <button onClick={() => setActiveTab('new')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'new' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Yeni Sınav</button>
              <button onClick={() => setActiveTab('history')} className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'history' ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>Geçmiş</button>
          </div>
          {activeTab === 'new' && (
              <div className="animate-in fade-in slide-in-from-left-4 duration-300 space-y-6">
                <div className="space-y-3">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Sınav Türü Seç</label>
                    <div className="grid grid-cols-2 gap-3">
                        <button onClick={() => setExamMode('subject')} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${examMode === 'subject' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 shadow-md' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-500 hover:border-blue-200'}`}><Layers size={24} /><span className="text-sm font-bold">Konu Tarama</span></button>
                        <button onClick={() => setExamMode('general')} className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${examMode === 'general' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 shadow-md' : 'border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-500 hover:border-blue-200'}`}><FileText size={24} /><span className="text-sm font-bold">{examType} Provası</span></button>
                    </div>
                </div>
                <div className="w-full space-y-6 bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm">
                    {examMode === 'subject' && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                            <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Ders Seçimi</label><div className="relative mt-1"><select value={selectedSubject} onChange={(e) => { setSelectedSubject(e.target.value as Subject); setSelectedTopic('Karışık'); }} className="w-full p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm focus:border-blue-400 outline-none text-slate-700 dark:text-slate-200 text-lg font-medium appearance-none transition-colors">{AVAILABLE_SUBJECTS.map(s => (<option key={s} value={s}>{s}</option>))}</select><div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div></div></div>
                            <div><label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Konu (İsteğe Bağlı)</label><div className="relative mt-1"><select value={selectedTopic} onChange={(e) => setSelectedTopic(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-sm focus:border-blue-400 outline-none text-slate-700 dark:text-slate-200 text-base appearance-none transition-colors"><option value="Karışık">Tüm Konular (Karışık)</option>{(TOPICS[selectedSubject as string] || []).map(t => (<option key={t} value={t}>{t}</option>))}</select><div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div></div></div>
                        </div>
                    )}
                    {examMode === 'general' && (<div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl border border-indigo-100 dark:border-indigo-800 text-indigo-800 dark:text-indigo-300 text-sm animate-in fade-in slide-in-from-top-2 duration-300"><p className="font-bold mb-1">Genel Deneme Modu</p><p className="opacity-80 text-xs">Sistem senin için {grade}. Sınıf kapsamındaki tüm derslerden karma bir simülasyon hazırlayacak.</p></div>)}
                    <div className="space-y-2"><label className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1">Zorluk Seviyesi</label><div className="grid grid-cols-3 gap-2">{['Kolay', 'Orta', 'Zor'].map((d) => (<button key={d} onClick={() => setDifficulty(d as any)} className={`py-3 rounded-xl text-sm font-bold transition-all border ${difficulty === d ? 'bg-slate-800 dark:bg-white border-slate-800 dark:border-white text-white dark:text-slate-800 shadow-lg' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>{d}</button>))}</div></div>
                </div>
                <button onClick={startQuiz} disabled={isLoading} className={`w-full py-4 rounded-2xl font-bold shadow-lg flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 text-white ${examMode === 'general' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:brightness-110' : 'bg-blue-600 hover:bg-blue-700'}`}>{isLoading ? (<><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div><span>SINAV HAZIRLANIYOR...</span></>) : (<> {remainingQuizzes === 0 ? <Lock size={20} /> : <Play size={20} fill="currentColor" />}<span>{remainingQuizzes === 0 ? "GÜNLÜK HAK DOLDU" : "SINAVI BAŞLAT"}</span></>)}</button>
            </div>
          )}
          {activeTab === 'history' && (
             <div className="animate-in fade-in slide-in-from-right-4 duration-300 h-full flex flex-col">
                 <div className="flex justify-between items-center mb-4 px-1"><h3 className="text-sm font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Son Sınavların</h3>{history.length > 0 && (<button onClick={() => { if(confirm('Silmek istediğine emin misin?')) { setHistory([]); localStorage.removeItem('exam_history'); } }} className="text-xs text-red-400 flex items-center gap-1 hover:text-red-600"><Trash2 size={12} /> Temizle</button>)}</div>
                 {history.length === 0 ? (<div className="flex flex-col items-center justify-center py-12 text-center bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 opacity-60"><History size={48} className="text-slate-300 mb-2" /><p className="text-slate-500 font-medium">Henüz bir deneme çözmedin.</p></div>) : (<div className="space-y-3 pb-20">{history.map((record) => (<div key={record.id} className="bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-soft flex items-center justify-between"><div><div className="flex items-center gap-2 text-[10px] text-slate-400 mb-1"><Calendar size={10} /><span>{new Date(record.date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute:'2-digit' })}</span></div><h4 className="font-bold text-slate-800 dark:text-white text-sm">{record.subject}</h4><div className="text-xs text-slate-500 mt-1"><span className="font-medium text-green-600">{record.correctCount} Doğru</span><span className="mx-1 text-slate-300">/</span><span>{record.totalQuestions} Soru</span> {record.duration && <span className="ml-2 text-slate-400">({Math.floor(record.duration/60)}dk)</span>}</div></div><div className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold border-4 ${record.score >= 70 ? 'border-green-100 text-green-600 bg-green-50 dark:bg-green-900/20' : record.score >= 40 ? 'border-orange-100 text-orange-600 bg-orange-50 dark:bg-orange-900/20' : 'border-red-100 text-red-600 bg-red-50 dark:bg-red-900/20'}`}>{record.score}</div></div>))}</div>)}
             </div>
          )}
        </div>
      </Layout>
    );
  }

  if (step === 'quiz') {
    const question = questions[currentQuestionIndex];
    if (!question) return null;

    return (
      <Layout title={examMode === 'general' ? 'GENEL DENEME' : selectedSubject.toUpperCase()}>
        <div className="p-5 flex flex-col min-h-full pb-20 relative">
          <div className="absolute top-5 right-5 z-10 bg-slate-800 text-white px-3 py-1.5 rounded-full text-xs font-mono font-bold shadow-md flex items-center gap-2">
              <Clock size={12} className="animate-pulse text-red-400" />
              {formatDuration(elapsedTime)}
          </div>
          <div className="mb-6"><div className="flex justify-between items-end mb-2"><span className="text-xs font-bold text-slate-400">İlerleme</span><span className="text-sm font-bold text-blue-600">{currentQuestionIndex + 1} <span className="text-slate-300">/</span> {questions.length}</span></div><div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden"><div className="bg-blue-500 h-full rounded-full transition-all duration-300" style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}></div></div></div>
          
          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-card mb-6">
              <div className="flex items-center justify-between mb-4">
                  <div className="inline-block px-3 py-1 bg-slate-50 dark:bg-slate-700 border border-slate-100 dark:border-slate-600 rounded-lg text-xs font-bold text-slate-500 dark:text-slate-400">SORU {currentQuestionIndex + 1}</div>
                  {question.topic && (<span className="text-[10px] font-bold text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-lg uppercase tracking-wider">{question.topic}</span>)}
              </div>
              <div className="text-lg font-medium text-slate-800 dark:text-white leading-relaxed">
                  <MathText text={question.questionText} />
              </div>
              {question.image && (
                  <div className="mt-4 mb-2 p-6 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl flex justify-center items-center overflow-hidden">
                      <div className="w-full max-w-[300px] h-auto flex justify-center [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[250px]" dangerouslySetInnerHTML={{ __html: question.image }} />
                  </div>
              )}
          </div>
          <div className="space-y-3 mb-6">
              {question.options && question.options.map((option, idx) => { 
                  let btnClass = "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-300 shadow-soft"; 
                  if (showExplanation) { 
                      if (idx === question.correctAnswerIndex) btnClass = "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400"; 
                      else if (idx === userAnswers[currentQuestionIndex]) btnClass = "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400"; 
                      else btnClass = "bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-400 opacity-60"; 
                  } else if (userAnswers[currentQuestionIndex] === idx) btnClass = "bg-blue-50 dark:bg-blue-900/20 border-blue-400 dark:border-blue-600 text-blue-700 dark:text-blue-300 shadow-md"; 
                  return (
                      <button key={idx} onClick={() => handleAnswer(idx)} disabled={showExplanation} className={`w-full p-4 rounded-2xl border-2 text-left flex items-center gap-4 transition-all ${btnClass}`}>
                          <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold border shrink-0">{String.fromCharCode(65 + idx)}</span>
                          <span className="text-base font-medium flex-1"><MathText text={option} /></span>
                      </button>
                  ); 
              })}
          </div>
          {showExplanation && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-2xl border border-blue-100 dark:border-blue-800 mb-6">
                      <div className="flex items-center gap-2 mb-2 text-blue-700 dark:text-blue-400 font-bold text-sm"><AlertCircle size={16} /><span>ÇÖZÜM</span></div>
                      <div className="text-sm text-blue-900 dark:text-blue-200 leading-relaxed"><MathText text={question.explanation} /></div>
                  </div>
                  <button onClick={nextQuestion} className="w-full bg-slate-800 dark:bg-white text-white dark:text-slate-800 py-4 rounded-xl font-bold shadow-lg hover:bg-slate-900 dark:hover:bg-slate-100 transition-colors text-lg">{currentQuestionIndex === questions.length - 1 ? "SONUCU KAYDET & GÖR" : "SIRADAKİ SORU"}</button>
              </div>
          )}
        </div>
      </Layout>
    );
  }

  // RESULT MODE
  if (step === 'result') {
    const totalQs = questions?.length || 1;
    const totalCorrect = userAnswers.reduce((acc, ans, idx) => {
        if (questions && questions[idx] && ans === questions[idx].correctAnswerIndex) {
            return (acc || 0) + 1;
        }
        return acc;
    }, 0) || 0;
    const score = Math.round((totalCorrect / totalQs) * 100);
    const duration = Math.floor((Date.now() - startTimeRef.current) / 1000);
    
    // Analyze Weak Topics
    const incorrectQuestions = questions ? questions.filter((q, idx) => userAnswers[idx] !== null && userAnswers[idx] !== q.correctAnswerIndex) : [];
    const weakTopicsSet = new Set<string>();
    incorrectQuestions.forEach(q => {
        if (q.topic) weakTopicsSet.add(q.topic);
    });
    const weakTopics = Array.from(weakTopicsSet);

    return (
      <Layout title="SONUÇLAR">
        <div className="p-6 pb-20 flex flex-col items-center min-h-[60vh] text-center space-y-6 animate-in zoom-in-95 duration-300">
          
          <div className="relative mt-4">
              <div className={`absolute inset-0 blur-3xl rounded-full opacity-30 ${score >= 70 ? 'bg-green-300' : 'bg-orange-300'}`}></div>
              <div className={`relative w-40 h-40 rounded-full flex flex-col items-center justify-center border-8 shadow-xl bg-white dark:bg-slate-800 ${score >= 70 ? 'border-green-100 dark:border-green-900 text-green-500' : 'border-orange-100 dark:border-orange-900 text-orange-500'}`}>
                  <span className="text-5xl font-black tracking-tighter">{score}</span>
                  <span className="text-xs font-bold uppercase text-slate-400 mt-1">Puan</span>
              </div>
          </div>
          
          <div className="w-full">
              <h2 className={`text-2xl font-bold mb-2 ${score >= 70 ? 'text-green-600' : 'text-orange-500'}`}>
                  {score >= 70 ? "Harika İş!" : "Biraz Daha Çalışalım"}
              </h2>
              
              <div className="flex justify-center gap-2 mb-6">
                  <div className="flex flex-col items-center bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 min-w-[80px]">
                      <Check size={20} className="text-green-500 mb-1" />
                      <span className="font-bold text-slate-800 dark:text-white">{totalCorrect}</span>
                      <span className="text-[10px] text-slate-400 uppercase">Doğru</span>
                  </div>
                  <div className="flex flex-col items-center bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 min-w-[80px]">
                      <AlertCircle size={20} className="text-red-500 mb-1" />
                      <span className="font-bold text-slate-800 dark:text-white">{totalQs - totalCorrect}</span>
                      <span className="text-[10px] text-slate-400 uppercase">Yanlış</span>
                  </div>
                  <div className="flex flex-col items-center bg-white dark:bg-slate-800 p-2 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 min-w-[80px]">
                      <Clock size={20} className="text-blue-500 mb-1" />
                      <span className="font-bold text-slate-800 dark:text-white">{formatDuration(duration)}</span>
                      <span className="text-[10px] text-slate-400 uppercase">Süre</span>
                  </div>
              </div>

              {weakTopics.length > 0 && (
                  <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-5 border border-red-100 dark:border-red-900 text-left mb-4 shadow-sm">
                      <div className="flex items-center gap-2 mb-3 text-red-600 dark:text-red-400 font-bold text-sm uppercase tracking-wide">
                          <BrainCircuit size={18} />
                          <span>Eksik Konu Analizi</span>
                      </div>
                      <div className="space-y-2">
                          {weakTopics.map(topic => (
                              <div key={topic} className="flex items-center justify-between bg-white dark:bg-slate-800 border border-red-100 dark:border-red-900 p-2 rounded-lg shadow-sm">
                                  <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{topic}</span>
                                  <div className="flex gap-1">
                                      {onStartLesson && (
                                          <button 
                                            onClick={() => onStartLesson(topic)}
                                            className="text-[10px] font-bold bg-indigo-50 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 px-2 py-1 rounded hover:bg-indigo-100 transition-colors flex items-center gap-1 border border-indigo-100 dark:border-indigo-800"
                                          >
                                              <GraduationCap size={12} /> Chat
                                          </button>
                                      )}
                                      {onStartLiveLesson && (
                                          <button 
                                            onClick={() => onStartLiveLesson(topic)}
                                            className="text-[10px] font-bold bg-green-50 dark:bg-green-900 text-green-600 dark:text-green-300 px-2 py-1 rounded hover:bg-green-100 transition-colors flex items-center gap-1 border border-green-100 dark:border-green-800"
                                          >
                                              <Mic size={12} /> Robo Teacher
                                          </button>
                                      )}
                                  </div>
                              </div>
                          ))}
                      </div>
                      
                      {onCreatePlan && (
                          <button 
                            onClick={() => onCreatePlan(weakTopics)}
                            className="w-full mt-4 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl font-bold text-xs shadow-lg flex items-center justify-center gap-2 hover:brightness-110 transition-all active:scale-95"
                          >
                              <RefreshCw size={16} />
                              BU KONULAR İÇİN PROGRAM OLUŞTUR
                          </button>
                      )}
                  </div>
              )}

              <button 
                onClick={() => { setStep('setup'); setQuestions([]); setUserAnswers([]); setShowExplanation(false); }} 
                className="w-full bg-slate-800 dark:bg-white text-white dark:text-slate-800 py-4 rounded-xl font-bold shadow-lg hover:bg-slate-900 dark:hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
              >
                  {weakTopics.length > 0 ? 'YENİ TEST İLE DEVAM ET' : 'TEKRAR ÇÖZ'} <ArrowRight size={18} />
              </button>
          </div>
        </div>
      </Layout>
    );
  }
  return null;
};

export default Exams;
