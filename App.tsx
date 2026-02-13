
import React, { useState, useEffect } from 'react';
import Navigation from './components/Navigation';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import Planner from './pages/Planner';
import Exams from './pages/Exams';
import PastQuestions from './pages/PastQuestions';
import Motivation from './pages/Motivation';
import TeacherDashboard from './pages/TeacherDashboard';
import LoginPage from './pages/LoginPage';
import SchoolManagement from './pages/SchoolManagement';
import OwnerDashboard from './pages/OwnerDashboard'; 
import StudentMessages from './pages/StudentMessages'; 
import MistakeNotebook from './MistakeNotebook'; 
import LiveTutor from './pages/LiveTutor';
import Profile from './pages/Profile';
import Flashcards from './pages/Flashcards'; 
import { Task, UserStats, Subject, User } from './types';
import { generateRemedialPlan } from './services/geminiService';
import { authService } from './services/authService';
import { LogOut, ShieldAlert } from 'lucide-react';

const TASKS_STORAGE_KEY = 'app_tasks';
const STATS_STORAGE_KEY = 'app_user_stats';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Initialize activeTab based on stored user role to prevent flash of wrong dashboard
  const [activeTab, setActiveTab] = useState(() => {
      const savedUser = localStorage.getItem('app_current_user');
      if (savedUser) {
          try {
              const user = JSON.parse(savedUser);
              if (user.role === 'owner') return 'owner_dashboard';
              if (user.role === 'teacher') return 'teacher';
          } catch(e) { return 'dashboard'; }
      }
      return 'dashboard';
  });

  const [securityAlert, setSecurityAlert] = useState(false);
  
  // Lesson Request State
  const [pendingLessonTopic, setPendingLessonTopic] = useState<string | null>(null);
  const [pendingLiveTopic, setPendingLiveTopic] = useState<string | null>(null);
  
  const [tasks, setTasks] = useState<Task[]>(() => {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
  });

  const [stats, setStats] = useState<UserStats>(() => {
      const saved = localStorage.getItem(STATS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : {
        streak: 0,
        points: 0,
        tasksCompleted: 0,
        targetNet: 0, 
        currentNet: 0,
        targetSchool: ''
      };
  });

  useEffect(() => {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  }, [stats]);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
        setCurrentUser(user);
        
        // Only set tab if it's the first load/login
        if (!activeTab || activeTab === 'dashboard') {
            if (user.role === 'teacher') setActiveTab('teacher');
            else if (user.role === 'school_admin') setActiveTab('dashboard'); 
            else if (user.role === 'owner') setActiveTab('owner_dashboard');
        }
        
        setStats(prev => {
            if (!prev.targetSchool || prev.targetSchool === '') {
                const isYKS = user.examType === 'YKS';
                return {
                    ...prev,
                    targetNet: isYKS ? 120 : 90,
                    targetSchool: isYKS ? 'Hedef Üniversite' : 'Hedef Lise',
                    streak: prev.streak || 1,
                    points: prev.points || 50
                };
            }
            return prev;
        });
    }

    const storedTheme = localStorage.getItem('theme');
    if (storedTheme === 'dark' || !storedTheme) {
      document.documentElement.classList.add('dark');
      if (!storedTheme) localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
      let interval: any;
      if (currentUser && currentUser.role === 'pro_student') {
          interval = setInterval(() => {
              const isValid = authService.isSessionValid();
              if (!isValid) {
                  setSecurityAlert(true);
                  authService.logout();
                  setCurrentUser(null);
                  setActiveTab('dashboard');
              }
          }, 5000);
      }
      return () => clearInterval(interval);
  }, [currentUser]);

  useEffect(() => {
    const completedCount = tasks.filter(t => t.completed).length;
    if (completedCount !== stats.tasksCompleted) {
       const diff = completedCount - stats.tasksCompleted;
       const pointsToAdd = diff > 0 ? diff * 10 : 0;
       setStats(prev => ({ ...prev, tasksCompleted: completedCount, points: prev.points + pointsToAdd }));
    }
  }, [tasks, stats.tasksCompleted]);

  const handleUpdateStats = (newStats: Partial<UserStats>) => {
      setStats(prev => ({ ...prev, ...newStats }));
  };

  const handleCreateRemedialPlan = async (weakTopics: string[]) => {
    if (weakTopics.length === 0) return;
    const planText = await generateRemedialPlan(weakTopics);
    const lines = planText.split('\n').filter(l => l.trim().length > 0);
    const newTasks: Task[] = lines.map((line, idx) => ({
      id: Date.now() + idx.toString(),
      title: line.replace(/^[-*•]\s*/, ''),
      subject: Subject.OTHER, 
      completed: false,
      dueDate: new Date().toISOString(),
      difficulty: 'medium'
    }));
    setTasks(prev => [...prev, ...newTasks]);
    setActiveTab('planner');
  };

  const handleStartAiLesson = (topic: string) => {
      setPendingLessonTopic(topic);
      setActiveTab('chat');
  };

  const handleStartLiveLesson = (topic: string) => {
      setPendingLiveTopic(topic);
      setActiveTab('live-tutor');
  };

  const handleLogout = () => {
      authService.logout();
      setCurrentUser(null);
      setActiveTab('dashboard');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        if (currentUser?.role === 'school_admin') {
            return <SchoolManagement currentUser={currentUser} />;
        }
        if (currentUser?.role === 'teacher') {
            return <TeacherDashboard currentUser={currentUser} />;
        }
        if (currentUser?.role === 'owner') {
            return <OwnerDashboard currentUser={currentUser} activeTab={activeTab} />;
        }
        return <Dashboard stats={stats} updateStats={handleUpdateStats} onNavigate={setActiveTab} currentUser={currentUser} />;
      
      case 'chat': 
        return <Chat 
                  startingTopic={pendingLessonTopic} 
                  onTopicStarted={() => setPendingLessonTopic(null)} 
               />;
      case 'live-tutor': 
        return <LiveTutor 
                  startingTopic={pendingLiveTopic}
                  onTopicStarted={() => setPendingLiveTopic(null)}
               />; 
      case 'planner': 
        return <Planner 
                  tasks={tasks} 
                  setTasks={setTasks} 
                  onStartLiveLesson={handleStartLiveLesson}
               />;
      case 'exams': 
        return <Exams 
                  onCreatePlan={handleCreateRemedialPlan} 
                  onStartLesson={handleStartAiLesson}
                  onStartLiveLesson={handleStartLiveLesson}
               />;
      case 'flashcards': 
        return currentUser ? <Flashcards currentUser={currentUser} /> : null;
      case 'past-questions': 
        return currentUser ? <PastQuestions currentUser={currentUser} onCreatePlan={handleCreateRemedialPlan} /> : null;
      case 'motivation': 
        return <Motivation stats={stats} />;
      case 'student_messages': 
        return currentUser ? <StudentMessages currentUser={currentUser} /> : null;
      case 'mistake_notebook': 
        return <MistakeNotebook 
                  currentUser={currentUser} 
                  onStartLesson={handleStartAiLesson}
               />;
      case 'profile': 
        return currentUser ? <Profile stats={stats} currentUser={currentUser} /> : null;
      case 'owner_dashboard': 
        return currentUser ? <OwnerDashboard currentUser={currentUser} activeTab={activeTab} /> : null;
      case 'teacher': 
        return currentUser ? <TeacherDashboard currentUser={currentUser} /> : null;
      default: 
        return <Dashboard stats={stats} updateStats={handleUpdateStats} onNavigate={setActiveTab} currentUser={currentUser} />;
    }
  };

  if (!currentUser) {
      return (
        <div className="h-[100dvh] w-screen flex items-center justify-center bg-slate-100 dark:bg-slate-900 overflow-hidden transition-colors duration-300 relative">
             {securityAlert && (
                 <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm animate-in fade-in zoom-in px-4">
                     <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl w-full max-w-sm text-center shadow-2xl border-2 border-red-500">
                         <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse">
                             <ShieldAlert size={40} className="text-red-600" />
                         </div>
                         <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">GÜVENLİK UYARISI</h2>
                         <p className="text-slate-600 dark:text-slate-300 text-sm mb-6 leading-relaxed">
                             Hesabınıza başka bir cihazdan giriş yapıldığı tespit edildi.
                         </p>
                         <button onClick={() => setSecurityAlert(false)} className="w-full py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-colors">Tamam</button>
                     </div>
                 </div>
             )}
             
             <div className="w-full h-full bg-slate-50 dark:bg-slate-900 flex flex-col relative transition-colors duration-300">
                <LoginPage onLogin={(user) => {
                    setCurrentUser(user);
                    const isYKS = user.examType === 'YKS';
                    setStats(prev => ({
                        ...prev,
                        targetNet: isYKS ? 120 : 90,
                        targetSchool: isYKS ? 'Hedef Üniversite' : 'Hedef Lise'
                    }));
                    
                    if (user.role === 'teacher') setActiveTab('teacher');
                    else if (user.role === 'school_admin') setActiveTab('dashboard');
                    else if (user.role === 'owner') setActiveTab('owner_dashboard');
                    else setActiveTab('dashboard');
                }} />
             </div>
        </div>
      );
  }

  return (
    <div className="h-[100dvh] w-screen bg-slate-50 dark:bg-slate-950 flex flex-col overflow-hidden transition-colors duration-300">
        
        <div className="bg-white dark:bg-slate-900 px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center z-10 shrink-0 transition-colors duration-300 pt-safe">
            <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold uppercase ${
                    currentUser.role === 'owner' ? 'bg-slate-800' :
                    currentUser.role === 'school_admin' ? 'bg-blue-600' : 
                    currentUser.role === 'teacher' ? 'bg-purple-600' : 'bg-orange-500'
                }`}>
                    {currentUser.username.substring(0,2)}
                </div>
                <div className="leading-tight">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">{currentUser.name}</p>
                    <p className="text-[10px] text-slate-400 capitalize">
                        {currentUser.role === 'owner' ? 'Sistem Yöneticisi' :
                         currentUser.role === 'school_admin' ? 'Okul Yöneticisi' : 
                         currentUser.role === 'teacher' ? 'Öğretmen' : 
                         (currentUser.examType ? `${currentUser.examType} Öğrencisi` : 'Öğrenci')}
                    </p>
                </div>
            </div>
            <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 transition-colors">
                <LogOut size={16} />
            </button>
        </div>

        <div className="flex-1 overflow-hidden relative flex flex-col bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
          {renderContent()}
        </div>
        
        <Navigation 
            activeTab={activeTab} 
            onTabChange={setActiveTab} 
            userRole={currentUser.role}
        />
    </div>
  );
};

export default App;
