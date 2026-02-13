
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { Task, Subject } from '../types';
import { Plus, Trash2, Check, BrainCircuit, Calendar as CalendarIcon, X, Sparkles, Clock, Target, Calendar, PlusCircle, Save, Mic } from 'lucide-react';
import { suggestStudyPlan, generateSmartWeeklyPlan } from '../services/geminiService';
import { usageService } from '../services/usageService';
import { authService } from '../services/authService';
import { configService } from '../services/configService';
import UpgradeModal from '../components/UpgradeModal';

interface PlannerProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  onStartLiveLesson?: (topic: string) => void; // New Prop
}

const Planner: React.FC<PlannerProps> = ({ tasks, setTasks, onStartLiveLesson }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [isSmartPlanOpen, setIsSmartPlanOpen] = useState(false); // New Modal State
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState<Subject>(Subject.MATH);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Smart Plan Form State
  const [dailyHours, setDailyHours] = useState(2);
  const [selectedFocusSubjects, setSelectedFocusSubjects] = useState<string[]>([]);

  // Daily Question Add Modal State
  const [questionModalDate, setQuestionModalDate] = useState<string | null>(null);
  const [qSubject, setQSubject] = useState<Subject>(Subject.MATH);
  const [qTopic, setQTopic] = useState('');
  const [qCount, setQCount] = useState('');

  // Get current user for Exam Type
  const currentUser = authService.getCurrentUser();
  const examType = currentUser?.examType || 'LGS';
  
  // Use Dynamic Dates
  const targetDate = configService.getExamDate(examType);

  // Filter Subjects based on Exam Type
  const availableSubjects = Object.values(Subject).filter(s => {
      if (s === Subject.GENERAL || s === Subject.OTHER) return false;
      if (examType === 'LGS') {
          return [Subject.MATH, Subject.SCIENCE, Subject.TURKISH, Subject.HISTORY, Subject.ENGLISH, Subject.RELIGION].includes(s);
      } else {
          // YKS Subjects (Excluding generic Science, including specific branches)
          return [Subject.MATH, Subject.TURKISH, Subject.PHYSICS, Subject.CHEMISTRY, Subject.BIOLOGY, Subject.HISTORY, Subject.GEOGRAPHY, Subject.PHILOSOPHY, Subject.LITERATURE, Subject.RELIGION, Subject.ENGLISH].includes(s);
      }
  });

  const addTask = () => {
    if (!newTaskTitle.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      subject: newTaskSubject,
      completed: false,
      dueDate: new Date().toISOString(),
      difficulty: 'medium'
    };
    setTasks([...tasks, task]);
    setNewTaskTitle('');
    setIsAdding(false);
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleGeneratePlan = async () => {
    // CHECK USAGE LIMIT
    if (!usageService.checkLimit('plan')) {
        setShowUpgradeModal(true);
        return;
    }

    const topic = prompt(`${examType} için hangi konuda çalışma programı istiyorsun? (Örn: ${examType === 'LGS' ? 'Kareköklü Sayılar' : 'Türev'})`);
    if (!topic) return;

    usageService.incrementUsage('plan');
    setIsGenerating(true);
    const planText = await suggestStudyPlan(topic);
    setIsGenerating(false);
    
    const lines = planText.split('\n').filter(l => l.trim().length > 0);
    const newGeneratedTasks: Task[] = lines.map((line, idx) => ({
      id: Date.now() + idx.toString(),
      title: line.replace(/^[-*•]\s*/, ''), 
      subject: Subject.OTHER,
      completed: false,
      dueDate: new Date().toISOString(),
      difficulty: 'medium'
    }));

    setTasks(prev => [...prev, ...newGeneratedTasks]);
  };

  // NEW: Smart Plan Generator
  const handleSmartPlanGenerate = async () => {
      if (!usageService.checkLimit('plan')) {
          setShowUpgradeModal(true);
          return;
      }

      setIsGenerating(true);
      
      // Calculate days until exam
      const now = new Date();
      const diffTime = Math.abs(targetDate.getTime() - now.getTime());
      const daysUntilExam = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      // Call new service
      const weeklyPlanData = await generateSmartWeeklyPlan(dailyHours, selectedFocusSubjects, daysUntilExam);
      
      // Convert JSON structure to Flat Task List
      const newTasks: Task[] = [];
      const today = new Date();

      weeklyPlanData.forEach((dayPlan: any) => {
          const taskDate = new Date(today);
          taskDate.setDate(today.getDate() + dayPlan.dayOffset);
          
          dayPlan.tasks.forEach((t: any, idx: number) => {
              newTasks.push({
                  id: Date.now() + Math.random().toString(),
                  title: t.title,
                  subject: t.subject as Subject || Subject.OTHER,
                  difficulty: t.difficulty || 'medium',
                  completed: false,
                  dueDate: taskDate.toISOString()
              });
          });
      });

      setTasks(prev => [...prev, ...newTasks]);
      setIsGenerating(false);
      setIsSmartPlanOpen(false);
      usageService.incrementUsage('plan');
  };

  const toggleFocusSubject = (subj: string) => {
      if (selectedFocusSubjects.includes(subj)) {
          setSelectedFocusSubjects(prev => prev.filter(s => s !== subj));
      } else {
          setSelectedFocusSubjects(prev => [...prev, subj]);
      }
  };

  // Handle saving specific question task for a day
  const saveDailyQuestion = () => {
      if (!questionModalDate || !qCount) return;

      const title = `${qTopic ? qTopic : 'Soru Çözümü'} (${qCount} Soru)`;
      
      const newTask: Task = {
          id: Date.now().toString(),
          title: title,
          subject: qSubject,
          completed: false,
          dueDate: questionModalDate, // Use the stored ISO string
          difficulty: 'medium'
      };

      setTasks(prev => [...prev, newTask]);
      
      // Reset & Close
      setQTopic('');
      setQCount('');
      setQuestionModalDate(null);
  };

  const getSubjectColorStyles = (subject: string) => {
    switch(subject) {
      case Subject.MATH: return 'bg-blue-100 text-blue-700 border-blue-200';
      case Subject.SCIENCE: return 'bg-green-100 text-green-700 border-green-200';
      case Subject.PHYSICS: return 'bg-green-100 text-green-700 border-green-200';
      case Subject.CHEMISTRY: return 'bg-teal-100 text-teal-700 border-teal-200';
      case Subject.BIOLOGY: return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case Subject.TURKISH: return 'bg-red-100 text-red-700 border-red-200';
      case Subject.HISTORY: return 'bg-amber-100 text-amber-700 border-amber-200';
      case Subject.ENGLISH: return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatDate = (dateStr: string) => {
      const d = new Date(dateStr);
      const today = new Date();
      if (d.toDateString() === today.toDateString()) return 'Bugün';
      return d.toLocaleDateString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  // Group tasks by Date for display
  const sortedTasks = [...tasks].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  return (
    <Layout title="ÇALIŞMA PROGRAMI">
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
        featureName="Yapay Zeka Planlama" 
      />

      {/* DAILY QUESTION ADD MODAL */}
      {questionModalDate && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-5 relative">
                  <button onClick={() => setQuestionModalDate(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
                      <X size={20} />
                  </button>
                  
                  <div className="flex items-center gap-2 mb-4 text-slate-800 font-bold">
                      <Target className="text-orange-500" size={20} />
                      <h3>Soru Hedefi Ekle</h3>
                  </div>
                  
                  <div className="space-y-3">
                      <div>
                          <label className="text-xs font-bold text-slate-400 ml-1">Ders</label>
                          <select 
                            value={qSubject}
                            onChange={(e) => setQSubject(e.target.value as Subject)}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 mt-1 text-slate-900"
                          >
                            {availableSubjects.map(s => (
                                <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                      </div>
                      
                      <div>
                          <label className="text-xs font-bold text-slate-400 ml-1">Konu (İsteğe Bağlı)</label>
                          <input 
                            type="text" 
                            placeholder="Örn: Üslü Sayılar"
                            value={qTopic}
                            onChange={(e) => setQTopic(e.target.value)}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 mt-1 text-slate-900"
                          />
                      </div>

                      <div>
                          <label className="text-xs font-bold text-slate-400 ml-1">Soru Sayısı</label>
                          <input 
                            type="number" 
                            placeholder="Örn: 20"
                            value={qCount}
                            onChange={(e) => setQCount(e.target.value)}
                            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-orange-400 mt-1 text-slate-900"
                          />
                      </div>

                      <button 
                        onClick={saveDailyQuestion}
                        className="w-full py-3 bg-slate-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 mt-2 hover:bg-slate-900"
                      >
                          <Save size={16} /> KAYDET
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* SMART PLAN MODAL */}
      {isSmartPlanOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden relative flex flex-col max-h-[90vh]">
                  <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <div className="flex items-center gap-2 text-indigo-600 font-bold">
                          <Sparkles size={20} />
                          <span>Akıllı Haftalık Planlayıcı ({examType})</span>
                      </div>
                      <button onClick={() => setIsSmartPlanOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                  </div>
                  
                  <div className="p-6 space-y-6 overflow-y-auto">
                      <p className="text-sm text-slate-500">
                          Sınav tarihine ({targetDate.toLocaleDateString('tr-TR')}) ve senin alışkanlıklarına göre <strong className="text-slate-700">otomatik yoğunluk ayarlı</strong> bir program oluşturacağım.
                      </p>

                      {/* Input 1: Hours */}
                      <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-3">
                              <Clock size={14} /> Günlük Çalışma Saati
                          </label>
                          <div className="flex gap-2">
                              {[1, 2, 3, 4, 5].map(h => (
                                  <button 
                                    key={h}
                                    onClick={() => setDailyHours(h)}
                                    className={`flex-1 py-2 rounded-xl text-sm font-bold border transition-all ${
                                        dailyHours === h 
                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' 
                                        : 'bg-white text-slate-500 border-slate-200 hover:border-indigo-300'
                                    }`}
                                  >
                                      {h}s
                                  </button>
                              ))}
                          </div>
                      </div>

                      {/* Input 2: Subjects */}
                      <div>
                          <label className="flex items-center gap-2 text-xs font-bold text-slate-500 uppercase mb-3">
                              <Target size={14} /> Odaklanılacak Dersler
                          </label>
                          <div className="grid grid-cols-2 gap-2">
                              {availableSubjects.map(subj => (
                                  <button
                                    key={subj}
                                    onClick={() => toggleFocusSubject(subj)}
                                    className={`p-3 rounded-xl text-xs font-bold text-left border transition-all flex items-center justify-between ${
                                        selectedFocusSubjects.includes(subj)
                                        ? 'bg-indigo-50 border-indigo-200 text-indigo-700'
                                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                                    }`}
                                  >
                                      {subj}
                                      {selectedFocusSubjects.includes(subj) && <Check size={14} />}
                                  </button>
                              ))}
                          </div>
                      </div>
                  </div>

                  <div className="p-5 border-t border-slate-100 bg-slate-50">
                      <button 
                        onClick={handleSmartPlanGenerate}
                        disabled={isGenerating}
                        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                          {isGenerating ? <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></div> : <Sparkles size={18} />}
                          <span>PROGRAMI OLUŞTUR</span>
                      </button>
                  </div>
              </div>
          </div>
      )}

      <div className="p-4 pb-24">
        
        {/* Actions */}
        <div className="flex gap-3 mb-6">
           <button 
             onClick={() => setIsSmartPlanOpen(true)}
             disabled={isGenerating}
             className="flex-1 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3 px-4 rounded-xl shadow-lg hover:brightness-110 transition-all flex items-center justify-center gap-2 text-xs md:text-sm font-bold tracking-wide border border-white/10"
           >
             <Sparkles size={18} />
             <span>AKILLI HAFTALIK PLAN</span>
           </button>
           
           <button 
             onClick={handleGeneratePlan}
             className="px-4 bg-white border border-slate-200 text-slate-600 rounded-xl shadow-soft hover:bg-slate-50 transition-all flex items-center justify-center gap-2 text-xs font-bold"
           >
             <BrainCircuit size={18} />
             <span className="hidden md:inline">Konu Bazlı</span>
           </button>

           <button 
             onClick={() => setIsAdding(!isAdding)}
             className={`w-12 h-12 bg-white border border-slate-200 rounded-xl shadow-soft flex items-center justify-center transition-all ${
                 isAdding ? 'bg-slate-100 text-slate-600' : 'text-blue-500 hover:bg-blue-50'
             }`}
           >
             {isAdding ? <X size={24} /> : <Plus size={24} />}
           </button>
        </div>

        {/* Add Task Form */}
        {isAdding && (
          <div className="bg-white p-4 rounded-2xl shadow-card border border-slate-100 mb-6 animate-in slide-in-from-top-4 fade-in duration-200">
            <h3 className="font-bold text-slate-700 mb-3 text-sm uppercase tracking-wider">Manuel Görev Ekle</h3>
            <input 
              type="text"
              autoFocus
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Örn: 50 soru çöz..."
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl mb-3 focus:outline-none focus:border-blue-400 focus:bg-white text-slate-800 placeholder-slate-400 transition-all"
              onKeyDown={(e) => {
                if (e.key === 'Enter') addTask();
              }}
            />
            <div className="flex justify-between items-center gap-2">
              <select 
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value as Subject)}
                className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-700 focus:border-blue-400 outline-none"
              >
                {availableSubjects.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
              <button 
                onClick={addTask}
                className="bg-slate-800 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-slate-900 transition-colors"
              >
                EKLE
              </button>
            </div>
          </div>
        )}

        {/* Task List */}
        <div className="space-y-3">
          {sortedTasks.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-400">
                 <CalendarIcon size={32} />
              </div>
              <p className="text-slate-600 font-bold">Program Boş</p>
              <p className="text-xs text-slate-400 mt-1">Yapay zeka ile kişisel haftalık planını oluştur.</p>
            </div>
          ) : (
            sortedTasks.map((task, index) => {
              // Date Header Logic
              const showDateHeader = index === 0 || formatDate(task.dueDate) !== formatDate(sortedTasks[index-1].dueDate);
              
              return (
                <React.Fragment key={task.id}>
                  {showDateHeader && (
                      <div className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-sm py-2 px-1 mt-2 flex justify-between items-center rounded-lg">
                          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                              <Calendar size={12} />
                              {formatDate(task.dueDate)}
                          </h3>
                          <button 
                            onClick={() => setQuestionModalDate(task.dueDate)}
                            className="flex items-center gap-1 text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded-lg border border-blue-100 hover:bg-blue-100 transition-colors"
                          >
                              <PlusCircle size={12} /> Soru Ekle
                          </button>
                      </div>
                  )}
                  <div 
                    className={`group flex items-center p-4 rounded-xl border transition-all duration-300 ${
                      task.completed 
                        ? 'bg-slate-50 border-slate-100' 
                        : 'bg-white border-slate-100 shadow-soft hover:border-blue-200'
                    }`}
                  >
                    <button 
                      onClick={() => toggleTask(task.id)}
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center mr-3 transition-colors ${
                        task.completed 
                          ? 'bg-green-50 border-green-500 text-white' 
                          : 'border-slate-300 text-transparent hover:border-blue-400'
                      }`}
                    >
                      <Check size={14} strokeWidth={4} />
                    </button>
                    
                    <div className="flex-1 min-w-0">
                      <p className={`font-medium text-base truncate ${task.completed ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                          <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${getSubjectColorStyles(task.subject)}`}>
                            {task.subject}
                          </span>
                          {/* Live Tutor Action */}
                          {onStartLiveLesson && !task.completed && (
                              <button 
                                onClick={() => onStartLiveLesson(task.title)}
                                className="flex items-center gap-1 text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded border border-purple-100 hover:bg-purple-100 transition-colors"
                              >
                                  <Mic size={10} /> Konuyu Dinle
                              </button>
                          )}
                      </div>
                    </div>

                    <button 
                      onClick={() => deleteTask(task.id)}
                      className="p-2 text-slate-300 hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </React.Fragment>
              );
            })
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Planner;
