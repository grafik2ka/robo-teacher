
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Subject, Question, User, ExamType } from '../types';
import { getPastExamQuestionsBatch } from '../services/geminiService';
import { ArrowLeft, History, ArrowRight as ArrowRightIcon, BrainCircuit, XCircle, Trophy, RefreshCcw, AlertCircle, CheckCircle2, Clock, Layers, FileText, Check, BookOpen, PenTool, Globe } from 'lucide-react';
import MathText from '../components/MathText';

// Updated to cover 2010-2024 (15 Years)
const YEARS = Array.from({ length: 15 }, (_, i) => (2024 - i).toString()); 

// --- CONFIGURATION TYPES ---
type SessionKey = string;

interface SubjectConfig {
    id: Subject;
    count: number;
    label: string;
}

interface SessionConfig {
    key: string;
    title: string;
    totalTime: number; // Minutes
    subjects: SubjectConfig[];
    color: string;
    icon: React.ElementType;
}

// --- LGS CONFIGURATION ---
const LGS_SESSIONS: SessionConfig[] = [
    {
        key: 'lgs_sozel',
        title: '1. Oturum (Sözel)',
        totalTime: 75,
        color: 'bg-orange-500',
        icon: FileText,
        subjects: [
            { id: Subject.TURKISH, count: 20, label: 'Türkçe' },
            { id: Subject.HISTORY, count: 10, label: 'İnkılap' },
            { id: Subject.RELIGION, count: 10, label: 'Din K.' },
            { id: Subject.ENGLISH, count: 10, label: 'İngilizce' }
        ]
    },
    {
        key: 'lgs_sayisal',
        title: '2. Oturum (Sayısal)',
        totalTime: 80,
        color: 'bg-blue-600',
        icon: BrainCircuit,
        subjects: [
            { id: Subject.MATH, count: 20, label: 'Matematik' },
            { id: Subject.SCIENCE, count: 20, label: 'Fen Bil.' }
        ]
    }
];

// --- YKS CONFIGURATION ---
const YKS_SESSIONS: SessionConfig[] = [
    {
        key: 'tyt',
        title: 'TYT (Temel Yeterlilik)',
        totalTime: 165,
        color: 'bg-indigo-600',
        icon: Layers,
        subjects: [
            { id: Subject.TURKISH, count: 40, label: 'Türkçe' },
            { id: Subject.MATH, count: 40, label: 'Matematik' },
            { id: Subject.SCIENCE, count: 20, label: 'Fen Bil.' }, // Physics, Chem, Bio combined in logic usually, keeping generic for mapping
            { id: Subject.HISTORY, count: 20, label: 'Sosyal' } // History, Geo, Phil, Religion combined
        ]
    },
    {
        key: 'ayt_say',
        title: 'AYT (Sayısal)',
        totalTime: 180,
        color: 'bg-blue-700',
        icon: BrainCircuit,
        subjects: [
            { id: Subject.MATH, count: 40, label: 'Matematik' },
            { id: Subject.PHYSICS, count: 14, label: 'Fizik' },
            { id: Subject.CHEMISTRY, count: 13, label: 'Kimya' },
            { id: Subject.BIOLOGY, count: 13, label: 'Biyoloji' }
        ]
    },
    {
        key: 'ayt_ea',
        title: 'AYT (Eşit Ağırlık)',
        totalTime: 180,
        color: 'bg-orange-600',
        icon: PenTool,
        subjects: [
            { id: Subject.MATH, count: 40, label: 'Matematik' },
            { id: Subject.LITERATURE, count: 24, label: 'Edb-Sos1' },
            { id: Subject.HISTORY, count: 10, label: 'Tarih-1' },
            { id: Subject.GEOGRAPHY, count: 6, label: 'Coğ-1' }
        ]
    },
    {
        key: 'ydt',
        title: 'YDT (Yabancı Dil)',
        totalTime: 120,
        color: 'bg-purple-600',
        icon: Globe,
        subjects: [
            { id: Subject.ENGLISH, count: 80, label: 'İngilizce' }
        ]
    }
];

interface PastQuestionsProps {
    currentUser: User;
    onCreatePlan?: (weakTopics: string[]) => void;
}

const PastQuestions: React.FC<PastQuestionsProps> = ({ currentUser, onCreatePlan }) => {
  // Determine available sessions based on user exam type
  const examType = currentUser.examType || 'LGS';
  const AVAILABLE_SESSIONS = examType === 'LGS' ? LGS_SESSIONS : YKS_SESSIONS;

  // State 1: Setup
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [selectedSessionKey, setSelectedSessionKey] = useState<string | null>(null);
  
  // State 2: Exam Active
  const [activeSubject, setActiveSubject] = useState<Subject | null>(null);
  const [questionsMap, setQuestionsMap] = useState<Record<string, Question[]>>({});
  const [userAnswers, setUserAnswers] = useState<Record<string, Record<number, number>>>({}); // { Subject: { qIndex: optionIndex } }
  const [isLoadingSubject, setIsLoadingSubject] = useState(false);
  const [examFinished, setExamFinished] = useState(false);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState<number>(0); // in seconds

  // --- TIMER LOGIC ---
  useEffect(() => {
      let interval: any;
      if (selectedSessionKey && !examFinished && timeLeft > 0) {
          interval = setInterval(() => {
              setTimeLeft((prev) => {
                  if (prev <= 1) {
                      finishExam();
                      return 0;
                  }
                  return prev - 1;
              });
          }, 1000);
      }
      return () => clearInterval(interval);
  }, [selectedSessionKey, examFinished, timeLeft]);

  // --- HANDLERS ---

  const handleSessionSelect = (sessionKey: string) => {
      const sessionConfig = AVAILABLE_SESSIONS.find(s => s.key === sessionKey);
      if (!sessionConfig) return;

      setSelectedSessionKey(sessionKey);
      setTimeLeft(sessionConfig.totalTime * 60); // Set time in seconds
      
      // Initialize empty answers for all subjects in session
      const initialAnswers: Record<string, Record<number, number>> = {};
      sessionConfig.subjects.forEach(subj => {
          initialAnswers[subj.id] = {};
      });
      setUserAnswers(initialAnswers);

      // Auto-select first subject
      handleSubjectChange(sessionConfig.subjects[0].id, sessionConfig);
  };

  const handleSubjectChange = async (subject: Subject, configOverride?: SessionConfig) => {
      const sessionConfig = configOverride || AVAILABLE_SESSIONS.find(s => s.key === selectedSessionKey);
      if (!sessionConfig) return;

      setActiveSubject(subject);
      
      // If questions not loaded for this subject, fetch them
      if (!questionsMap[subject] && selectedYear) {
          setIsLoadingSubject(true);
          
          const subjConfig = sessionConfig.subjects.find(s => s.id === subject);
          // For demo purposes, limit API calls to 5 questions per subject to save tokens/time
          const countToFetch = 5; 
          
          // Use AI to get questions (Simulating specific year & count)
          const questions = await getPastExamQuestionsBatch(selectedYear, subject, countToFetch);
          
          setQuestionsMap(prev => ({ ...prev, [subject]: questions }));
          setIsLoadingSubject(false);
      }
  };

  const handleAnswerSelect = (qIndex: number, optionIndex: number) => {
      if (!activeSubject || examFinished) return;
      
      setUserAnswers(prev => ({
          ...prev,
          [activeSubject]: {
              ...prev[activeSubject],
              [qIndex]: optionIndex
          }
      }));
  };

  const finishExam = () => {
      setExamFinished(true);
  };

  const resetAll = () => {
      setSelectedYear(null);
      setSelectedSessionKey(null);
      setQuestionsMap({});
      setUserAnswers({});
      setExamFinished(false);
      setTimeLeft(0);
  };

  const formatTime = (seconds: number) => {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // --- RENDER HELPERS ---

  // 1. YEAR SELECTION VIEW
  if (!selectedYear) {
    return (
      <Layout title="ÇIKMIŞ SORULAR" subtitle={`${examType} Arşivi`}>
        <div className="p-5 pb-24">
           <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-soft text-center mb-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-100 rounded-full blur-2xl -mr-6 -mt-6"></div>
                <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <History size={24} />
                </div>
                <h2 className="text-lg font-bold text-slate-800 mb-1">Sınav Arşivi ({examType})</h2>
                <p className="text-slate-400 text-xs">Yıl bazlı resmi sınav simülasyonu.</p>
           </div>

           {/* Responsive Grid: 3 cols mobile, 5 tablet, 6 desktop */}
           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">Yıl Seçimi</h3>
           <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
             {YEARS.map(year => (
               <button
                 key={year}
                 onClick={() => setSelectedYear(year)}
                 className="p-4 bg-white border border-slate-200 rounded-2xl hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600 transition-all font-bold text-lg text-slate-600 shadow-sm"
               >
                 {year}
               </button>
             ))}
           </div>
        </div>
      </Layout>
    );
  }

  // 2. SESSION SELECTION VIEW
  if (!selectedSessionKey) {
      return (
          <Layout title={`${selectedYear} ${examType}`} subtitle="Oturum Seçimi">
              <div className="p-5 space-y-4">
                  <button 
                    onClick={() => setSelectedYear(null)}
                    className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-2 transition-colors text-sm font-bold"
                  >
                    <ArrowLeft size={16} /> Yıl Seçimine Dön
                  </button>

                  <div className="text-center mb-6">
                      <h2 className="text-xl font-black text-slate-800">Oturum Seç</h2>
                      <p className="text-slate-500 text-sm">Hangi sınava girmek istiyorsun?</p>
                  </div>

                  <div className="grid gap-4">
                      {AVAILABLE_SESSIONS.map((session) => {
                          const Icon = session.icon;
                          const totalQs = session.subjects.reduce((a, b) => a + b.count, 0);
                          
                          return (
                            <button 
                                key={session.key}
                                onClick={() => handleSessionSelect(session.key)}
                                className={`w-full bg-white border-2 border-slate-100 p-5 rounded-3xl shadow-sm hover:border-blue-400 hover:shadow-lg transition-all group text-left relative overflow-hidden`}
                            >
                                <div className={`absolute top-0 right-0 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl ${session.color}`}>
                                    {session.totalTime} DK
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors bg-slate-50 text-slate-500 group-hover:text-white group-hover:${session.color.replace('bg-', 'bg-')}`}>
                                        <Icon size={28} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">{session.title}</h3>
                                        <p className="text-xs text-slate-500 mt-1 truncate max-w-[200px]">
                                            {session.subjects.map(s => s.label).join(', ')}
                                        </p>
                                        <div className="mt-2 text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-lg inline-block">
                                            Toplam {totalQs} Soru
                                        </div>
                                    </div>
                                </div>
                            </button>
                          )
                      })}
                  </div>
              </div>
          </Layout>
      )
  }

  // 3. EXAM ACTIVE VIEW
  const sessionConfig = AVAILABLE_SESSIONS.find(s => s.key === selectedSessionKey);
  if (!sessionConfig) return null;

  const activeQuestions = activeSubject ? questionsMap[activeSubject] : [];
  
  // Calculate stats for result
  const calculateSessionResults = () => {
      let totalCorrect = 0;
      let totalWrong = 0;
      let totalEmpty = 0;
      const weakTopicsSet = new Set<string>();

      sessionConfig.subjects.forEach(subj => {
          const qs = questionsMap[subj.id] || [];
          const ans = userAnswers[subj.id] || {};
          
          qs.forEach((q, idx) => {
              if (ans[idx] !== undefined) {
                  if (ans[idx] === q.correctAnswerIndex) {
                      totalCorrect++;
                  } else {
                      totalWrong++;
                      if (q.topic) weakTopicsSet.add(q.topic);
                  }
              } else {
                  totalEmpty++;
              }
          });
      });

      return { totalCorrect, totalWrong, totalEmpty, weakTopics: Array.from(weakTopicsSet) };
  };

  if (examFinished) {
      const results = calculateSessionResults();
      // Simple score calculation (Not actual ÖSYM formula)
      const net = results.totalCorrect - (results.totalWrong / 4);
      const score = Math.max(0, net * (examType === 'LGS' ? 5 : 3.5)); 

      return (
          <Layout title="SINAV SONUCU">
              <div className="p-6 pb-24 space-y-6">
                  <div className="bg-white rounded-3xl p-6 shadow-soft border border-slate-100 text-center">
                      <h2 className="text-xl font-bold text-slate-800 mb-1">{selectedYear} {examType}</h2>
                      <p className="text-sm text-slate-500 mb-6">{sessionConfig.title}</p>
                      
                      <div className="flex justify-center gap-6 my-6">
                          <div className="text-center">
                              <p className="text-3xl font-black text-green-600">{results.totalCorrect}</p>
                              <p className="text-xs font-bold text-slate-400">DOĞRU</p>
                          </div>
                          <div className="text-center">
                              <p className="text-3xl font-black text-red-500">{results.totalWrong}</p>
                              <p className="text-xs font-bold text-slate-400">YANLIŞ</p>
                          </div>
                          <div className="text-center">
                              <p className="text-3xl font-black text-slate-400">{results.totalEmpty}</p>
                              <p className="text-xs font-bold text-slate-400">BOŞ</p>
                          </div>
                      </div>
                      
                      <div className="p-4 bg-slate-50 rounded-2xl mb-4">
                          <p className="text-xs text-slate-500 font-bold uppercase">Tahmini Puan</p>
                          <p className="text-4xl font-black text-blue-600 mt-1">{score.toFixed(2)}</p>
                      </div>

                      {results.weakTopics.length > 0 && (
                          <div className="mt-4 p-4 bg-red-50 rounded-2xl border border-red-100 text-left">
                              <div className="flex items-center gap-2 text-red-600 font-bold text-sm mb-2">
                                  <AlertCircle size={16} /> Eksik Konular
                              </div>
                              <div className="flex flex-wrap gap-2">
                                  {results.weakTopics.map(t => (
                                      <span key={t} className="text-[10px] bg-white border border-red-100 text-slate-600 px-2 py-1 rounded-lg">
                                          {t}
                                      </span>
                                  ))}
                              </div>
                              {onCreatePlan && (
                                  <button 
                                    onClick={() => onCreatePlan(results.weakTopics)}
                                    className="w-full mt-3 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors"
                                  >
                                      Bu Konular İçin Çalışma Planı Oluştur
                                  </button>
                              )}
                          </div>
                      )}
                  </div>

                  <button onClick={resetAll} className="w-full py-3 bg-slate-800 text-white rounded-xl font-bold">
                      Sınavdan Çık
                  </button>
              </div>
          </Layout>
      )
  }

  return (
    <Layout title={`${selectedYear} / ${sessionConfig.title}`} noScroll>
        <div className="flex flex-col h-full bg-slate-50">
            {/* Header: Timer & Finish */}
            <div className={`shrink-0 px-4 py-3 ${sessionConfig.color} text-white flex justify-between items-center shadow-md`}>
                <div className="flex items-center gap-2">
                    <Clock size={20} className="animate-pulse" />
                    <span className="text-xl font-mono font-bold tracking-widest">{formatTime(timeLeft)}</span>
                </div>
                <button 
                    onClick={finishExam}
                    className="bg-white/20 hover:bg-white/30 px-4 py-1.5 rounded-lg text-xs font-bold backdrop-blur-sm transition-colors"
                >
                    Sınavı Bitir
                </button>
            </div>

            {/* Subject Tabs */}
            <div className="shrink-0 bg-white border-b border-slate-200 overflow-x-auto">
                <div className="flex px-2">
                    {sessionConfig.subjects.map(subj => {
                        const isActive = activeSubject === subj.id;
                        // Calculate answered count for this subject
                        const answeredCount = Object.keys(userAnswers[subj.id] || {}).length;
                        
                        return (
                            <button
                                key={subj.id}
                                onClick={() => handleSubjectChange(subj.id)}
                                className={`flex-1 min-w-[80px] py-3 text-xs font-bold text-center border-b-2 transition-all relative ${
                                    isActive 
                                    ? `border-${sessionConfig.color.replace('bg-', '')} text-slate-800` 
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                            >
                                {subj.label}
                                <span className="block text-[9px] font-normal opacity-70">
                                    {answeredCount}/{subj.count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Questions Area */}
            <div className="flex-1 overflow-y-auto p-4 pb-20">
                {isLoadingSubject ? (
                    <div className="flex flex-col items-center justify-center h-full space-y-4 opacity-60">
                        <div className="w-10 h-10 border-4 border-slate-300 border-t-blue-600 rounded-full animate-spin"></div>
                        <p className="text-sm font-bold text-slate-500">Kitapçık Hazırlanıyor...</p>
                        <p className="text-[10px] text-slate-400">Yapay zeka soruları oluşturuyor.</p>
                    </div>
                ) : activeQuestions.length > 0 ? (
                    <div className="space-y-8">
                        {activeQuestions.map((q, idx) => {
                            const selectedOption = userAnswers[activeSubject!]?.[idx];
                            return (
                                <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                                    <div className="flex justify-between mb-4">
                                        <span className="font-bold text-sm text-slate-500 bg-slate-100 px-2 py-1 rounded">Soru {idx + 1}</span>
                                        {q.topic && <span className="text-[9px] bg-blue-50 text-blue-600 px-2 py-1 rounded font-bold uppercase">{q.topic}</span>}
                                    </div>
                                    <div className="text-sm font-medium text-slate-800 leading-relaxed mb-4">
                                        <MathText text={q.questionText} />
                                    </div>
                                    
                                    {/* Enhanced SVG Image Rendering */}
                                    {q.image && (
                                        <div className="mb-4 p-6 bg-slate-50 border border-slate-200 rounded-2xl flex justify-center items-center overflow-hidden">
                                            <div 
                                                className="w-full max-w-[300px] h-auto flex justify-center [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[250px]"
                                                dangerouslySetInnerHTML={{ __html: q.image }} 
                                            />
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        {q.options.map((opt, optIdx) => (
                                            <button
                                                key={optIdx}
                                                onClick={() => handleAnswerSelect(idx, optIdx)}
                                                className={`w-full text-left p-3 rounded-xl border text-sm flex items-center gap-3 transition-all ${
                                                    selectedOption === optIdx 
                                                    ? 'bg-slate-800 text-white border-slate-800 shadow-md' 
                                                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                                                }`}
                                            >
                                                <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border ${selectedOption === optIdx ? 'border-white' : 'border-slate-300 text-slate-400'}`}>
                                                    {String.fromCharCode(65 + optIdx)}
                                                </span>
                                                <MathText text={opt} />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                        
                        <div className="p-4 text-center text-slate-400 text-xs">
                            <p>Bu bölümdeki tüm sorular yüklendi.</p>
                            <p>Diğer derslere geçebilir veya sınavı bitirebilirsin.</p>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-6">
                        <AlertCircle size={32} className="text-red-400 mb-2" />
                        <p className="text-slate-600 font-bold">Sorular Yüklenemedi</p>
                        <button onClick={() => handleSubjectChange(activeSubject!)} className="mt-4 px-4 py-2 bg-slate-200 hover:bg-slate-300 rounded-lg text-xs font-bold">Tekrar Dene</button>
                    </div>
                )}
            </div>
        </div>
    </Layout>
  );
};

export default PastQuestions;
