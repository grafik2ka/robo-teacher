
import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { User, Student, SchoolAnnouncement, SchoolEvent, ExamType } from '../types';
import { authService } from '../services/authService';
import { 
    Users, GraduationCap, LayoutGrid, BookOpen, Trash2, Lock, 
    BarChart, Trophy, Medal, Gift, TrendingUp, Activity, UploadCloud, 
    MessageSquare, Calendar, Plus, Megaphone, Bell, Clock, HelpCircle, 
    School, Settings, Save, Image as ImageIcon, Loader2, Search, 
    ChevronRight, MoreHorizontal, Filter, Download, Mail, PieChart,
    CalendarDays, LayoutDashboard, CheckCircle2, AlertCircle, X, UserPlus,
    BrainCircuit, Shield, Eye, Target, Zap, FileSpreadsheet, Server,
    Check, Minus, RefreshCcw
} from 'lucide-react';

interface SchoolManagementProps {
  currentUser: User;
}

// --- CUSTOM MINI CHART COMPONENT ---
const SparkLine: React.FC<{ data: number[], color?: string }> = ({ data, color = 'text-blue-500' }) => {
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - ((d - min) / range) * 100;
        return `${x},${y}`;
    }).join(' ');

    return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-10 overflow-visible">
            <polyline 
                points={points} 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="3" 
                className={color}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

const SchoolManagement: React.FC<SchoolManagementProps> = ({ currentUser }) => {
  // Navigation & UI State
  const [activeSection, setActiveSection] = useState<'overview' | 'students' | 'teachers' | 'classes' | 'communication' | 'settings'>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // --- SCHOOL LEVEL STATE ---
  const [schoolLevel, setSchoolLevel] = useState<ExamType>('LGS');

  // --- DATA STATES ---
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [announcements, setAnnouncements] = useState<SchoolAnnouncement[]>([]);
  const [events, setEvents] = useState<SchoolEvent[]>([]);

  // --- LIVE OPS STATE (Simulated) ---
  const [liveMetrics, setLiveMetrics] = useState({
      activeStudents: 0,
      examsInProgress: 0,
      aiQueriesToday: 0
  });

  // --- FORM STATES ---
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentUsername, setNewStudentUsername] = useState('');
  const [newStudentPassword, setNewStudentPassword] = useState('');
  const [classroom, setClassroom] = useState('');
  const [schoolNumber, setSchoolNumber] = useState('');
  const [advisorTeacher, setAdvisorTeacher] = useState('');
  const [createdStudent, setCreatedStudent] = useState<{username: string, name: string} | null>(null);
  
  // Bulk Upload
  const [isBulkUpload, setIsBulkUpload] = useState(false);
  const [bulkData, setBulkData] = useState('');
  const [bulkStatus, setBulkStatus] = useState<{success: number, fail: number} | null>(null);

  // Teacher
  const [newTeacherName, setNewTeacherName] = useState('');
  const [newTeacherUsername, setNewTeacherUsername] = useState('');
  const [newTeacherPassword, setNewTeacherPassword] = useState('');
  const [assignedClasses, setAssignedClasses] = useState('');
  const [createdTeacher, setCreatedTeacher] = useState<{username: string, name: string} | null>(null);

  // Communication
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '' });
  const [newEvent, setNewEvent] = useState({ title: '', date: '', type: 'exam' as 'exam' | 'meeting' | 'holiday' });

  // Settings Form State
  const [schoolName, setSchoolName] = useState(currentUser.name);
  const [schoolAddress, setSchoolAddress] = useState(currentUser.address || '');
  const [schoolLogo, setSchoolLogo] = useState(currentUser.logo || '');
  const [schoolPhone, setSchoolPhone] = useState(currentUser.contactPhone || '');
  const [schoolEmail, setSchoolEmail] = useState(currentUser.contactEmail || '');
  const [isSavingSettings, setIsSavingSettings] = useState(false);

  // Attendance State
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceClass, setAttendanceClass] = useState<string>('');
  const [attendanceDate, setAttendanceDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedAbsentStudents, setSelectedAbsentStudents] = useState<string[]>([]); // List of student IDs

  // Modals & Feedback
  const [error, setError] = useState('');
  const [rewardMessage, setRewardMessage] = useState<string | null>(null);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);

  // --- INITIAL LOAD & FILTERING ---
  useEffect(() => {
      refreshData();
  }, [currentUser.id, schoolLevel]);

  // Live Metrics Simulation
  useEffect(() => {
      const interval = setInterval(() => {
          setLiveMetrics(prev => ({
              activeStudents: Math.floor(Math.random() * 50) + 10, // Simulated
              examsInProgress: Math.floor(Math.random() * 10),
              aiQueriesToday: prev.aiQueriesToday + Math.floor(Math.random() * 5)
          }));
      }, 5000);
      return () => clearInterval(interval);
  }, []);

  const refreshData = () => {
      const allStudents = authService.getStudentsForSchool(currentUser.id);
      setStudents(allStudents.filter(s => (s.examType || 'LGS') === schoolLevel));
      setTeachers(authService.getTeachersForSchool(currentUser.id));
      setAnnouncements(authService.getAnnouncements(currentUser.id));
      setEvents(authService.getEvents(currentUser.id));
  };

  // --- ANALYTICS HELPERS ---
  const getClassPerformance = () => {
      const classMap: Record<string, { total: number, count: number, risks: number, absences: number }> = {};
      students.forEach(s => {
          if (!s.classroom) return;
          if (!classMap[s.classroom]) classMap[s.classroom] = { total: 0, count: 0, risks: 0, absences: 0 };
          classMap[s.classroom].total += s.avgScore;
          classMap[s.classroom].count += 1;
          if (s.status === 'struggling') classMap[s.classroom].risks += 1;
          if (s.absences) classMap[s.classroom].absences += s.absences.length;
      });

      return Object.entries(classMap).map(([name, data]) => ({
          name,
          avg: Math.round(data.total / data.count),
          count: data.count,
          risks: data.risks,
          totalAbsences: data.absences
      })).sort((a, b) => b.avg - a.avg);
  };

  const getTopStudents = () => {
      return [...students].sort((a, b) => b.avgScore - a.avgScore).slice(0, 5);
  };

  const handleGrantPro = (studentId: string, studentName: string) => {
      authService.upgradeStudentToPro(studentId);
      setRewardMessage(`${studentName} başarıyla Pro üyeliğe yükseltildi!`);
      setTimeout(() => setRewardMessage(null), 3000);
      refreshData();
  };

  const handleRollover = () => {
      if (confirm('DİKKAT: Bu işlem tüm öğrencilerin sınıfını bir üst seviyeye taşıyacak (Örn: 5. Sınıf -> 6. Sınıf) ve mevcut yıl verilerini arşive kaldıracaktır. Onaylıyor musunuz?')) {
          authService.endOfYearRollover(currentUser.id);
          refreshData();
          setRewardMessage("Yıl sonu devir işlemi başarıyla tamamlandı.");
          setTimeout(() => setRewardMessage(null), 3000);
      }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          if (file.size > 2 * 1024 * 1024) {
              setError("Logo boyutu 2MB'dan küçük olmalıdır.");
              return;
          }
          const reader = new FileReader();
          reader.onloadend = () => setSchoolLogo(reader.result as string);
          reader.readAsDataURL(file);
      }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
      e.preventDefault();
      setIsSavingSettings(true);
      try {
          authService.updateUser(currentUser.id, {
              name: schoolName,
              address: schoolAddress,
              logo: schoolLogo,
              contactEmail: schoolEmail,
              contactPhone: schoolPhone
          });
          
          // Force refresh logic or just wait
          setTimeout(() => {
              setIsSavingSettings(false);
              setRewardMessage("Kurum ayarları başarıyla güncellendi.");
              setTimeout(() => setRewardMessage(null), 3000);
              // reload page to see header changes
              window.location.reload(); 
          }, 800);
      } catch (err) {
          setError("Hata oluştu.");
          setIsSavingSettings(false);
      }
  };

  // --- ATTENDANCE LOGIC ---
  const openAttendanceModal = () => {
      const classes = Array.from(new Set(students.map(s => s.classroom).filter(Boolean)));
      if (classes.length > 0) setAttendanceClass(classes[0] as string);
      setSelectedAbsentStudents([]);
      setShowAttendanceModal(true);
  };

  const toggleStudentAbsence = (studentId: string) => {
      if (selectedAbsentStudents.includes(studentId)) {
          setSelectedAbsentStudents(prev => prev.filter(id => id !== studentId));
      } else {
          setSelectedAbsentStudents(prev => [...prev, studentId]);
      }
  };

  const saveAttendance = () => {
      // Logic: Iterate all students in the selected class.
      // If student ID is in selectedAbsentStudents, ADD the date to their absences if not present.
      // If student ID is NOT in selectedAbsentStudents, REMOVE the date if present (correction).
      
      const classStudents = students.filter(s => s.classroom === attendanceClass);
      
      classStudents.forEach(student => {
          let newAbsences = [...(student.absences || [])];
          const isMarkedAbsent = selectedAbsentStudents.includes(student.id);
          
          if (isMarkedAbsent) {
              if (!newAbsences.includes(attendanceDate)) newAbsences.push(attendanceDate);
          } else {
              newAbsences = newAbsences.filter(d => d !== attendanceDate);
          }
          
          // Update user via service
          authService.updateUser(student.id, { absences: newAbsences });
      });

      refreshData();
      setShowAttendanceModal(false);
      setRewardMessage(`${attendanceClass} sınıfı için yoklama kaydedildi.`);
      setTimeout(() => setRewardMessage(null), 3000);
  };

  // --- ENTITY HANDLERS ---
  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
        if (!newStudentName || !newStudentUsername || !newStudentPassword || !classroom) {
            setError('Lütfen zorunlu alanları doldurunuz.');
            return;
        }
        authService.createStudent(currentUser.id, newStudentName, newStudentUsername, newStudentPassword, classroom, schoolNumber, advisorTeacher, schoolLevel);
        setCreatedStudent({ username: newStudentUsername, name: newStudentName });
        setNewStudentName(''); setNewStudentUsername(''); setNewStudentPassword(''); setClassroom(''); setSchoolNumber('');
        refreshData();
    } catch (err: any) { setError(err.message); }
  };

  const handleBulkUpload = () => {
      if (!bulkData.trim()) return;
      const lines = bulkData.trim().split('\n');
      let success = 0; let fail = 0;
      lines.forEach(line => {
          const parts = line.split(',');
          if (parts.length >= 3) {
              try {
                  authService.createStudent(currentUser.id, parts[0].trim(), parts[1].trim(), '123456', parts[2].trim(), Math.floor(Math.random()*9000).toString(), '', schoolLevel);
                  success++;
              } catch (e) { fail++; }
          } else { fail++; }
      });
      setBulkStatus({ success, fail });
      setBulkData('');
      refreshData();
  };

  const handleAddTeacher = (e: React.FormEvent) => {
      e.preventDefault();
      setError('');
      try {
          if(!newTeacherName || !newTeacherUsername || !newTeacherPassword || !assignedClasses) { setError('Zorunlu alanlar eksik.'); return; }
          const classesArray = assignedClasses.split(',').map(c => c.trim()).filter(c => c.length > 0);
          authService.createTeacher(currentUser.id, newTeacherName, newTeacherUsername, newTeacherPassword, classesArray);
          setCreatedTeacher({ username: newTeacherUsername, name: newTeacherName });
          setNewTeacherName(''); setNewTeacherUsername(''); setNewTeacherPassword(''); setAssignedClasses('');
          refreshData();
      } catch (err: any) { setError(err.message); }
  };

  const handlePostAnnouncement = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newAnnouncement.title) return;
      authService.createAnnouncement({
          id: Date.now().toString(), schoolId: currentUser.id, title: newAnnouncement.title,
          content: newAnnouncement.content, date: new Date().toISOString(), type: 'info'
      });
      setNewAnnouncement({ title: '', content: '' });
      refreshData();
      setRewardMessage("Duyuru yayınlandı.");
      setTimeout(() => setRewardMessage(null), 3000);
  };

  const handleAddEvent = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newEvent.title || !newEvent.date) return;
      authService.createEvent({
          id: Date.now().toString(), schoolId: currentUser.id, title: newEvent.title,
          date: newEvent.date, type: newEvent.type
      });
      setNewEvent({ title: '', date: '', type: 'exam' });
      refreshData();
  };

  // --- RENDER HELPERS ---
  const StatCard = ({ title, value, icon: Icon, color, subText, chartData }: any) => (
      <div className="bg-white dark:bg-slate-800 p-5 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
          <div className={`absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity ${color}`}>
              <Icon size={80} />
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
              <div>
                  <div className="flex items-center gap-2 mb-2">
                      <div className={`p-2 rounded-xl ${color} bg-opacity-10 text-current`}>
                          <Icon size={20} />
                      </div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</span>
                  </div>
                  <h3 className="text-3xl font-black text-slate-800 dark:text-white mb-1">{value}</h3>
                  <p className="text-xs font-medium text-slate-400">{subText}</p>
              </div>
              {chartData && (
                  <div className="mt-4 opacity-50">
                      <SparkLine data={chartData} color={color.replace('text-', 'text-')} />
                  </div>
              )}
          </div>
      </div>
  );

  return (
    <Layout title="KURUMSAL YÖNETİM" noScroll>
      <div className="flex h-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-hidden">
          
          {/* SIDEBAR NAVIGATION */}
          <aside className={`flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} hidden md:flex z-30`}>
              <div className="p-6 flex items-center justify-between">
                  {!isSidebarCollapsed && (
                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                          {schoolLogo ? <img src={schoolLogo} className="w-8 h-8 rounded-full object-cover" /> : <School size={24} />}
                          <span className="font-black text-lg tracking-tighter truncate">{currentUser.name.substring(0, 12)}</span>
                      </div>
                  )}
                  <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 ml-auto">
                      {isSidebarCollapsed ? <LayoutDashboard size={20}/> : <MoreHorizontal size={20}/>}
                  </button>
              </div>

              {/* Level Switcher */}
              <div className={`px-4 mb-6 ${isSidebarCollapsed ? 'hidden' : 'block'}`}>
                  <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex shadow-inner">
                      <button 
                        onClick={() => setSchoolLevel('LGS')}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${schoolLevel === 'LGS' ? 'bg-white dark:bg-slate-700 shadow-md text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                          LGS
                      </button>
                      <button 
                        onClick={() => setSchoolLevel('YKS')}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${schoolLevel === 'YKS' ? 'bg-white dark:bg-slate-700 shadow-md text-purple-600' : 'text-slate-400 hover:text-slate-600'}`}
                      >
                          YKS
                      </button>
                  </div>
              </div>

              <nav className="flex-1 px-3 space-y-1">
                  {[
                      { id: 'overview', label: 'Komuta Merkezi', icon: LayoutDashboard },
                      { id: 'students', label: 'Öğrenciler', icon: Users },
                      { id: 'teachers', label: 'Akademik Kadro', icon: GraduationCap },
                      { id: 'classes', label: 'Sınıf & Müfredat', icon: LayoutGrid },
                      { id: 'communication', label: 'İletişim & Duyuru', icon: Megaphone },
                      { id: 'settings', label: 'Kurum Ayarları', icon: Settings }
                  ].map((item) => (
                      <button
                          key={item.id}
                          onClick={() => setActiveSection(item.id as any)}
                          className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all font-medium text-sm ${
                              activeSection === item.id 
                              ? 'bg-blue-600 text-white shadow-lg shadow-blue-200 dark:shadow-none' 
                              : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                          }`}
                      >
                          <item.icon size={20} />
                          {!isSidebarCollapsed && <span>{item.label}</span>}
                      </button>
                  ))}
              </nav>

              {!isSidebarCollapsed && (
                  <div className="p-4 m-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white shadow-lg">
                      <div className="flex items-center gap-2 mb-2">
                          <Activity size={16} className="animate-pulse" />
                          <span className="text-xs font-bold">Canlı Sistem</span>
                      </div>
                      <div className="text-2xl font-black">{liveMetrics.activeStudents}</div>
                      <div className="text-[10px] opacity-80">Şu an aktif öğrenci</div>
                  </div>
              )}
          </aside>

          {/* MAIN CONTENT */}
          <main className="flex-1 overflow-y-auto custom-scrollbar relative flex flex-col bg-slate-50 dark:bg-slate-950">
              
              {/* TOP HEADER */}
              <header className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-between items-center shadow-sm">
                  <div>
                      <h1 className="text-xl font-bold capitalize flex items-center gap-2 text-slate-800 dark:text-white">
                          {activeSection === 'overview' ? 'Okul Komuta Paneli' : 
                           activeSection === 'teachers' ? 'Öğretmen & Yetki Yönetimi' :
                           activeSection}
                          <span className={`text-[10px] px-2 py-0.5 rounded border font-bold ${schoolLevel === 'LGS' ? 'bg-blue-50 text-blue-600 border-blue-100' : 'bg-purple-50 text-purple-600 border-purple-100'}`}>{schoolLevel} Dönemi</span>
                      </h1>
                  </div>
                  <div className="flex items-center gap-4">
                      {/* Mobile Level Switcher */}
                      <button onClick={() => setSchoolLevel(l => l === 'LGS' ? 'YKS' : 'LGS')} className="md:hidden text-xs font-bold bg-slate-100 px-3 py-1 rounded-lg">
                          {schoolLevel}
                      </button>

                      <div className="relative hidden sm:block">
                          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input 
                            type="text" 
                            placeholder="Genel arama..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-none rounded-xl text-sm focus:ring-2 focus:ring-blue-500 w-64 transition-all"
                          />
                      </div>
                      <button className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 relative hover:bg-slate-200 transition-colors">
                          <Bell size={20} />
                          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                      </button>
                  </div>
              </header>

              <div className="p-6 pb-20 space-y-6">
                  
                  {/* ... (Existing sections) ... */}
                  {/* --- OVERVIEW (ENHANCED) --- */}
                  {activeSection === 'overview' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          
                          {/* Live Ops Bar */}
                          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                              <div className="flex-1 bg-slate-900 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between min-w-[200px]">
                                  <div>
                                      <p className="text-xs text-slate-400 font-bold uppercase mb-1">Anlık Sınavda</p>
                                      <p className="text-2xl font-black flex items-center gap-2">
                                          {liveMetrics.examsInProgress} <span className="text-xs font-normal bg-white/20 px-2 py-0.5 rounded-full animate-pulse">CANLI</span>
                                      </p>
                                  </div>
                                  <div className="p-3 bg-white/10 rounded-xl"><Clock size={20} /></div>
                              </div>
                              <div className="flex-1 bg-gradient-to-r from-indigo-600 to-blue-600 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between min-w-[200px]">
                                  <div>
                                      <p className="text-xs text-indigo-100 font-bold uppercase mb-1">AI Soru Çözümü</p>
                                      <p className="text-2xl font-black">{liveMetrics.aiQueriesToday}</p>
                                      <p className="text-[10px] opacity-80">Bugün Çözülen</p>
                                  </div>
                                  <div className="p-3 bg-white/10 rounded-xl"><BrainCircuit size={20} /></div>
                              </div>
                              <div className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-4 rounded-2xl shadow-sm flex items-center justify-between min-w-[200px]">
                                  <div>
                                      <p className="text-xs text-slate-400 font-bold uppercase mb-1">Riskli Öğrenci</p>
                                      <p className="text-2xl font-black text-red-500">{students.filter(s=>s.status==='struggling').length}</p>
                                      <p className="text-[10px] text-slate-400">Müdahale Bekliyor</p>
                                  </div>
                                  <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-500 rounded-xl"><AlertCircle size={20} /></div>
                              </div>
                          </div>

                          {/* KPI Cards with Charts */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                              <StatCard 
                                title="Toplam Öğrenci" 
                                value={students.length} 
                                subText="+12 Yeni Kayıt (Bu Ay)" 
                                icon={Users} 
                                color="text-blue-600" 
                                chartData={[120, 125, 130, 142, 145, 150]}
                              />
                              <StatCard 
                                title="Ortalama Başarı" 
                                value="78.4" 
                                subText="Geçen döneme göre +%2.4" 
                                icon={TrendingUp} 
                                color="text-green-600" 
                                chartData={[65, 68, 70, 72, 75, 78]}
                              />
                              <StatCard 
                                title="Ödev Tamamlama" 
                                value="%92" 
                                subText="Katılım Oranı" 
                                icon={CheckCircle2} 
                                color="text-purple-600" 
                                chartData={[80, 85, 82, 88, 90, 92]}
                              />
                              <StatCard 
                                title="Etkinlikler" 
                                value={events.filter(e=>e.type==='exam').length} 
                                subText="Planlanmış Sınav" 
                                icon={Calendar} 
                                color="text-orange-500" 
                              />
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                              {/* AI Strategic Analysis */}
                              <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 text-white p-6 rounded-3xl shadow-xl relative overflow-hidden border border-slate-700">
                                  <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500 rounded-full blur-[100px] opacity-20 -mr-10 -mt-10"></div>
                                  <div className="relative z-10">
                                      <div className="flex justify-between items-start mb-6">
                                          <div>
                                              <h3 className="font-bold text-xl flex items-center gap-2"><SparklesIcon /> AI Stratejik Raporu</h3>
                                              <p className="text-slate-400 text-xs mt-1">Okul genelindeki verilerin yapay zeka analizi.</p>
                                          </div>
                                          <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-lg shadow-blue-900/50">
                                              Raporu Yenile
                                          </button>
                                      </div>
                                      
                                      <div className="grid md:grid-cols-2 gap-6">
                                          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
                                              <h4 className="text-green-400 font-bold text-sm mb-2 flex items-center gap-2"><TrendingUp size={16}/> Güçlü Yönler</h4>
                                              <ul className="space-y-2 text-sm text-slate-300">
                                                  <li className="flex gap-2 items-start"><span className="mt-1.5 w-1 h-1 bg-green-400 rounded-full"></span> 8. Sınıfların Matematik netlerinde %15 artış var.</li>
                                                  <li className="flex gap-2 items-start"><span className="mt-1.5 w-1 h-1 bg-green-400 rounded-full"></span> Ödev teslim oranları geçen aya göre yükselişte.</li>
                                              </ul>
                                          </div>
                                          <div className="bg-white/5 p-4 rounded-2xl border border-white/10 backdrop-blur-md">
                                              <h4 className="text-orange-400 font-bold text-sm mb-2 flex items-center gap-2"><AlertCircle size={16}/> Dikkat Gerekenler</h4>
                                              <ul className="space-y-2 text-sm text-slate-300">
                                                  <li className="flex gap-2 items-start"><span className="mt-1.5 w-1 h-1 bg-orange-400 rounded-full"></span> 7-A sınıfında Fen Bilimleri devamsızlığı yüksek.</li>
                                                  <li className="flex gap-2 items-start"><span className="mt-1.5 w-1 h-1 bg-orange-400 rounded-full"></span> "Paragraf" konusunda genel bir kavram yanılgısı tespit edildi.</li>
                                              </ul>
                                          </div>
                                      </div>
                                  </div>
                              </div>

                              {/* Leaderboard */}
                              <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden flex flex-col">
                                  <div className="p-5 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30 flex justify-between items-center">
                                      <h3 className="font-bold text-slate-700 dark:text-white flex items-center gap-2">
                                          <Trophy size={18} className="text-yellow-500"/> Okul Birincileri
                                      </h3>
                                  </div>
                                  <div className="flex-1 overflow-y-auto p-2">
                                      {getTopStudents().map((s, i) => (
                                          <div key={s.id} className="flex items-center justify-between p-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl transition-colors">
                                              <div className="flex items-center gap-3">
                                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shadow-sm border-2 ${i===0 ? 'bg-yellow-100 border-yellow-200 text-yellow-700' : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-500'}`}>
                                                      {i+1}
                                                  </div>
                                                  <div>
                                                      <p className="text-xs font-bold text-slate-800 dark:text-white">{s.name}</p>
                                                      <p className="text-[10px] text-slate-400">{s.classroom}</p>
                                                  </div>
                                              </div>
                                              <span className="text-xs font-bold text-blue-600">{s.avgScore}p</span>
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          </div>
                      </div>
                  )}

                  {/* --- SETTINGS (FIXED) --- */}
                  {activeSection === 'settings' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
                              <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                                  <Settings size={20} className="text-slate-400" /> Kurum Bilgileri
                              </h2>
                              
                              <form onSubmit={handleSaveSettings} className="space-y-5">
                                  <div className="flex flex-col md:flex-row gap-6">
                                      {/* Logo Upload */}
                                      <div className="w-full md:w-auto flex flex-col items-center gap-3">
                                          <div className="w-32 h-32 rounded-3xl bg-slate-100 dark:bg-slate-700 border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center overflow-hidden relative group">
                                              {schoolLogo ? (
                                                  <img src={schoolLogo} alt="School Logo" className="w-full h-full object-cover" />
                                              ) : (
                                                  <ImageIcon size={32} className="text-slate-400" />
                                              )}
                                              <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white font-bold text-xs">
                                                  Değiştir
                                                  <input type="file" accept="image/*" onChange={handleLogoChange} className="hidden" />
                                              </label>
                                          </div>
                                          <p className="text-[10px] text-slate-400">Max 2MB (PNG/JPG)</p>
                                      </div>

                                      {/* Fields */}
                                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                                          <div className="md:col-span-2">
                                              <label className="text-xs font-bold text-slate-500 ml-1">Kurum Adı</label>
                                              <input type="text" value={schoolName} onChange={e => setSchoolName(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold" />
                                          </div>
                                          <div>
                                              <label className="text-xs font-bold text-slate-500 ml-1">E-posta</label>
                                              <input type="email" value={schoolEmail} onChange={e => setSchoolEmail(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
                                          </div>
                                          <div>
                                              <label className="text-xs font-bold text-slate-500 ml-1">Telefon</label>
                                              <input type="tel" value={schoolPhone} onChange={e => setSchoolPhone(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm" />
                                          </div>
                                          <div className="md:col-span-2">
                                              <label className="text-xs font-bold text-slate-500 ml-1">Adres</label>
                                              <textarea value={schoolAddress} onChange={e => setSchoolAddress(e.target.value)} rows={3} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm resize-none"></textarea>
                                          </div>
                                      </div>
                                  </div>

                                  <div className="pt-4 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                                      <button 
                                        type="submit" 
                                        disabled={isSavingSettings}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg disabled:opacity-70 transition-all"
                                      >
                                          {isSavingSettings ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                                          Ayarları Kaydet
                                      </button>
                                  </div>
                              </form>
                          </div>

                          {/* ACADEMIC YEAR ROLLOVER ACTION */}
                          <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-3xl border border-red-100 dark:border-red-900">
                              <h3 className="text-lg font-bold text-red-700 dark:text-red-400 mb-2 flex items-center gap-2">
                                  <RefreshCcw size={20}/> Yeni Eğitim Yılına Geçiş
                              </h3>
                              <p className="text-sm text-red-600/80 dark:text-red-300 mb-4">
                                  Bu işlem, tüm öğrencilerin sınıf seviyesini otomatik olarak bir üst sınıfa taşır (Örn: 5. Sınıf -> 6. Sınıf). 
                                  Mevcut yılın verileri (devamsızlık, notlar) arşivlenir. Mezun durumuna gelen öğrenciler sistemden mezun olarak işaretlenir.
                                  <br/><strong>Bu işlem geri alınamaz.</strong>
                              </p>
                              <button 
                                onClick={handleRollover}
                                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold text-sm shadow-lg flex items-center gap-2 transition-all"
                              >
                                  <RefreshCcw size={16} /> Devir İşlemini Başlat
                              </button>
                          </div>
                      </div>
                  )}

                  {/* ... (Other sections like students, teachers, classes, communication - keep as is) ... */}
                  {/* --- STUDENTS --- */}
                  {activeSection === 'students' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                          <div className="flex justify-between items-center">
                              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Öğrenci Yönetimi</h2>
                              <div className="flex gap-2">
                                  <button onClick={openAttendanceModal} className="bg-white border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all">
                                      <CalendarDays size={16} className="text-orange-500" /> Yoklama Al
                                  </button>
                                  <button onClick={() => setShowAddStudentModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg shadow-blue-200 dark:shadow-none transition-all">
                                      <UserPlus size={16} /> Yeni Kayıt
                                  </button>
                              </div>
                          </div>

                          {/* Student List */}
                          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                              <div className="overflow-x-auto">
                                  <table className="w-full text-left text-sm">
                                      <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 font-bold text-xs uppercase border-b border-slate-100 dark:border-slate-700">
                                          <tr>
                                              <th className="p-4">Öğrenci Bilgisi</th>
                                              <th className="p-4">Sınıf / No</th>
                                              <th className="p-4">Akademik Durum</th>
                                              <th className="p-4">Devamsızlık</th>
                                              <th className="p-4 text-right">İşlemler</th>
                                          </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                          {students.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())).map(student => (
                                              <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                                  <td className="p-4">
                                                      <div className="flex items-center gap-3">
                                                          <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-bold text-xs text-slate-500 dark:text-slate-300 border-2 border-white dark:border-slate-600 shadow-sm">
                                                              {student.name.substring(0,2).toUpperCase()}
                                                          </div>
                                                          <div>
                                                              <p className="font-bold text-slate-800 dark:text-white">{student.name}</p>
                                                              <p className="text-[10px] text-slate-400">@{student.username}</p>
                                                          </div>
                                                      </div>
                                                  </td>
                                                  <td className="p-4">
                                                      <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded text-xs font-bold border border-slate-200 dark:border-slate-600">
                                                          {student.classroom} - {student.schoolNumber}
                                                      </span>
                                                  </td>
                                                  <td className="p-4">
                                                      <div className="flex items-center gap-2">
                                                          <div className="w-16 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                                                              <div className={`h-full rounded-full ${student.avgScore > 80 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${student.avgScore}%` }}></div>
                                                          </div>
                                                          <span className="text-xs font-bold text-slate-600 dark:text-slate-300">{student.avgScore}</span>
                                                      </div>
                                                  </td>
                                                  <td className="p-4">
                                                      <div className="flex items-center gap-1 text-xs text-slate-500">
                                                          <span className={`font-bold px-2 py-1 rounded ${student.absences.length > 5 ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-600'}`}>
                                                              {student.absences.length} Gün
                                                          </span>
                                                      </div>
                                                  </td>
                                                  <td className="p-4 text-right">
                                                      <button onClick={() => handleGrantPro(student.id, student.name)} className="bg-gradient-to-r from-amber-200 to-yellow-400 text-yellow-800 hover:brightness-110 p-2 rounded-lg transition-all shadow-sm" title="Premium Hediye Et">
                                                          <Gift size={16} />
                                                      </button>
                                                  </td>
                                              </tr>
                                          ))}
                                      </tbody>
                                  </table>
                              </div>
                          </div>
                      </div>
                  )}

                  {/* ... (Teachers, Classes, Communication sections remain the same) ... */}
                  {/* --- TEACHERS --- */}
                  {activeSection === 'teachers' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                          <div className="flex justify-between items-center">
                              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Akademik Kadro & Yetkiler</h2>
                              <button onClick={() => setShowAddTeacherModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                                  <Plus size={16} /> Yeni Öğretmen
                              </button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                              {teachers.map(teacher => (
                                  <div key={teacher.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-lg transition-all group relative overflow-hidden">
                                      <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button className="p-1.5 bg-slate-100 dark:bg-slate-700 rounded-lg text-slate-500 hover:text-blue-600"><Settings size={14}/></button>
                                      </div>
                                      
                                      <div className="flex items-center gap-4 mb-4">
                                          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-xl shadow-inner">
                                              {teacher.name.substring(0,2).toUpperCase()}
                                          </div>
                                          <div>
                                              <h4 className="font-bold text-slate-800 dark:text-white">{teacher.name}</h4>
                                              <div className="flex items-center gap-1 mt-1">
                                                  <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded border border-green-200">Aktif</span>
                                                  <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">Öğretmen</span>
                                              </div>
                                          </div>
                                      </div>
                                      
                                      <div className="space-y-3">
                                          <div>
                                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Sorumlu Olduğu Sınıflar</p>
                                              <div className="flex flex-wrap gap-1">
                                                  {teacher.assignedClasses?.map(cls => (
                                                      <span key={cls} className="text-[10px] bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded font-bold border border-slate-100 dark:border-slate-600">
                                                          {cls}
                                                      </span>
                                                  ))}
                                                  {(!teacher.assignedClasses || teacher.assignedClasses.length === 0) && (
                                                      <span className="text-[10px] text-slate-400 italic">Sınıf atanmamış</span>
                                                  )}
                                              </div>
                                          </div>
                                          
                                          {/* Permission Toggles (Visual) */}
                                          <div className="pt-3 border-t border-slate-50 dark:border-slate-700">
                                              <div className="flex justify-between items-center text-xs text-slate-500 mb-1">
                                                  <span className="flex items-center gap-1"><Shield size={12}/> Zümre Başkanı</span>
                                                  <div className="w-8 h-4 bg-slate-200 rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full shadow-sm border border-slate-300 absolute left-0"></div></div>
                                              </div>
                                              <div className="flex justify-between items-center text-xs text-slate-500">
                                                  <span className="flex items-center gap-1"><Eye size={12}/> Sınav İzleme</span>
                                                  <div className="w-8 h-4 bg-green-200 rounded-full relative cursor-pointer"><div className="w-4 h-4 bg-white rounded-full shadow-sm border border-green-300 absolute right-0"></div></div>
                                              </div>
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}

                  {/* --- CLASSES --- */}
                  {activeSection === 'classes' && (
                      <div className="space-y-6 animate-in fade-in">
                          <div className="flex justify-between items-center">
                              <h2 className="text-lg font-bold text-slate-800 dark:text-white">Sınıf Performans Matrisi</h2>
                              <div className="flex gap-2">
                                  <button className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-2 rounded-xl flex items-center gap-2 hover:bg-slate-50">
                                      <FileSpreadsheet size={16}/> Excel Raporu
                                  </button>
                              </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                              {getClassPerformance().map((cls, idx) => (
                                  <div key={cls.name} className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden group hover:shadow-lg transition-all">
                                      {/* Background Number */}
                                      <div className="absolute -right-4 -bottom-8 text-9xl font-black text-slate-50 dark:text-slate-800 pointer-events-none group-hover:scale-110 transition-transform">
                                          {cls.name.replace(/\D/g, '')}
                                      </div>
                                      
                                      <div className="relative z-10">
                                          <div className="flex justify-between items-start mb-4">
                                              <div>
                                                  <h3 className="text-3xl font-black text-slate-800 dark:text-white">{cls.name}</h3>
                                                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">{cls.count} Öğrenci</p>
                                              </div>
                                              <div className={`px-3 py-1 rounded-xl text-xs font-bold border ${cls.avg > 80 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-blue-50 text-blue-700 border-blue-200'}`}>
                                                  Ort: {cls.avg}
                                              </div>
                                          </div>

                                          <div className="space-y-4">
                                              {/* Mini Stats */}
                                              <div className="flex gap-2">
                                                  <div className="flex-1 bg-slate-50 dark:bg-slate-700/50 p-2 rounded-xl text-center">
                                                      <p className="text-[10px] text-slate-400 uppercase font-bold">Toplam Devamsızlık</p>
                                                      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{cls.totalAbsences} Gün</p>
                                                  </div>
                                                  <div className="flex-1 bg-red-50 dark:bg-red-900/20 p-2 rounded-xl text-center border border-red-100 dark:border-red-900">
                                                      <p className="text-[10px] text-red-400 uppercase font-bold">Riskli</p>
                                                      <p className="text-sm font-bold text-red-600">{cls.risks}</p>
                                                  </div>
                                              </div>

                                              {/* Advisors */}
                                              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-700">
                                                  <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-500">DK</div>
                                                  <span className="text-xs text-slate-500">Danışman: <span className="font-bold text-slate-700 dark:text-slate-300">Demir Hoca</span></span>
                                              </div>
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  )}

                  {/* --- COMMUNICATION --- */}
                  {activeSection === 'communication' && (
                      <div className="bg-white dark:bg-slate-800 p-8 rounded-3xl border border-dashed border-slate-300 text-center">
                          <Megaphone size={48} className="mx-auto text-slate-300 mb-4" />
                          <h3 className="font-bold text-lg text-slate-600">İletişim Paneli</h3>
                          <p className="text-slate-400 text-sm">Toplu SMS ve Duyuru sistemi bu alanda yer alacak.</p>
                      </div>
                  )}

              </div>
          </main>

          {/* ... (Modals remain same) ... */}
          {/* --- ATTENDANCE MODAL --- */}
          {showAttendanceModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200">
                  <div className="bg-white dark:bg-slate-800 w-full max-w-4xl h-[90vh] rounded-3xl shadow-2xl overflow-hidden flex flex-col">
                      {/* Modal Header */}
                      <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
                          <div>
                              <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                  <CalendarDays className="text-orange-500" /> Sınıf Yoklaması
                              </h3>
                              <p className="text-xs text-slate-500">Devamsız öğrencileri seçerek işaretleyiniz.</p>
                          </div>
                          <div className="flex items-center gap-4">
                              <input 
                                type="date" 
                                value={attendanceDate}
                                onChange={(e) => setAttendanceDate(e.target.value)}
                                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-sm font-bold"
                              />
                              <button onClick={() => setShowAttendanceModal(false)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-500">
                                  <X size={20} />
                              </button>
                          </div>
                      </div>

                      {/* Filter Bar */}
                      <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex gap-2 overflow-x-auto no-scrollbar">
                          {Array.from(new Set(students.map(s => s.classroom).filter(Boolean))).sort().map(cls => (
                              <button
                                key={cls}
                                onClick={() => setAttendanceClass(cls as string)}
                                className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                                    attendanceClass === cls 
                                    ? 'bg-orange-500 text-white shadow-lg' 
                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                                }`}
                              >
                                  {cls}
                              </button>
                          ))}
                      </div>

                      {/* Student Grid */}
                      <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                              {students
                                .filter(s => s.classroom === attendanceClass)
                                .map(student => {
                                    const isAbsent = selectedAbsentStudents.includes(student.id);
                                    return (
                                        <div 
                                            key={student.id}
                                            onClick={() => toggleStudentAbsence(student.id)}
                                            className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 group ${
                                                isAbsent 
                                                ? 'bg-red-50 border-red-500 shadow-md transform scale-95' 
                                                : 'bg-white dark:bg-slate-800 border-transparent hover:border-slate-200 shadow-sm'
                                            }`}
                                        >
                                            {/* Status Indicator */}
                                            <div className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-colors ${isAbsent ? 'bg-red-500 text-white' : 'bg-slate-100 text-slate-300'}`}>
                                                {isAbsent ? <X size={14} strokeWidth={3} /> : <Check size={14} />}
                                            </div>

                                            <div className="flex flex-col items-center text-center pt-2">
                                                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold mb-3 transition-colors ${
                                                    isAbsent 
                                                    ? 'bg-red-100 text-red-600' 
                                                    : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
                                                }`}>
                                                    {student.name.substring(0,2).toUpperCase()}
                                                </div>
                                                <h4 className={`font-bold text-sm leading-tight mb-1 ${isAbsent ? 'text-red-700' : 'text-slate-800 dark:text-white'}`}>
                                                    {student.name}
                                                </h4>
                                                <p className="text-[10px] text-slate-400">{student.schoolNumber}</p>
                                            </div>
                                            
                                            {/* Status Label */}
                                            <div className={`mt-3 text-center text-[10px] font-bold uppercase tracking-wider py-1 rounded-lg ${isAbsent ? 'bg-red-200 text-red-800' : 'bg-green-100 text-green-700'}`}>
                                                {isAbsent ? 'YOK' : 'VAR'}
                                            </div>
                                        </div>
                                    )
                                })}
                          </div>
                          
                          {students.filter(s => s.classroom === attendanceClass).length === 0 && (
                              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                  <Users size={48} className="mb-2 opacity-50" />
                                  <p>Bu sınıfta öğrenci bulunamadı.</p>
                              </div>
                          )}
                      </div>

                      {/* Footer Actions */}
                      <div className="p-5 border-t border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-900 flex justify-between items-center">
                          <div className="text-xs text-slate-500">
                              <span className="font-bold text-slate-800 dark:text-white">{students.filter(s => s.classroom === attendanceClass).length}</span> Öğrenci Listelendi
                          </div>
                          <div className="flex gap-3">
                              <div className="flex items-center gap-2 px-4 py-2 bg-red-50 rounded-lg border border-red-100">
                                  <span className="text-red-600 font-black text-lg">{selectedAbsentStudents.length}</span>
                                  <span className="text-xs font-bold text-red-400 uppercase">Öğrenci Yok</span>
                              </div>
                              <button 
                                onClick={saveAttendance}
                                className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-3 rounded-xl font-bold shadow-lg transition-all active:scale-95 flex items-center gap-2"
                              >
                                  <Save size={18} /> Kaydet
                              </button>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {/* ... (Other modals for student/teacher creation) ... */}
          {showAddStudentModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
                  <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl p-6 relative">
                      <button onClick={() => setShowAddStudentModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={20} /></button>
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><UserPlus size={20} className="text-blue-600"/> Yeni Öğrenci Ekle</h3>
                      
                      {/* Toggle Bulk/Single */}
                      <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl mb-4">
                          <button onClick={() => setIsBulkUpload(false)} className={`flex-1 py-2 rounded-lg text-xs font-bold ${!isBulkUpload ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-500'}`}>Tekli Ekle</button>
                          <button onClick={() => setIsBulkUpload(true)} className={`flex-1 py-2 rounded-lg text-xs font-bold ${isBulkUpload ? 'bg-white dark:bg-slate-600 shadow' : 'text-slate-500'}`}>Toplu (Excel)</button>
                      </div>

                      {isBulkUpload ? (
                          <div className="space-y-3">
                              <p className="text-xs text-slate-500">Format: Ad Soyad, Kullanıcı Adı, Sınıf</p>
                              <textarea value={bulkData} onChange={e => setBulkData(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl h-32 text-sm font-mono" placeholder="Ali Veli, aliv, 8-A"></textarea>
                              <button onClick={handleBulkUpload} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Listeyi Yükle</button>
                              {bulkStatus && <p className="text-center text-xs font-bold"><span className="text-green-600">{bulkStatus.success} Başarılı</span>, <span className="text-red-500">{bulkStatus.fail} Hatalı</span></p>}
                          </div>
                      ) : (
                          <form onSubmit={handleAddStudent} className="space-y-3">
                              <input type="text" placeholder="Ad Soyad" value={newStudentName} onChange={e => setNewStudentName(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                              <div className="grid grid-cols-2 gap-2">
                                  <input type="text" placeholder="Kullanıcı Adı" value={newStudentUsername} onChange={e => setNewStudentUsername(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                                  <input type="text" placeholder="Şifre" value={newStudentPassword} onChange={e => setNewStudentPassword(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                  <input type="text" placeholder="Sınıf (8-A)" value={classroom} onChange={e => setClassroom(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                                  <input type="text" placeholder="No (123)" value={schoolNumber} onChange={e => setSchoolNumber(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                              </div>
                              <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700">Kaydet</button>
                          </form>
                      )}
                      {error && <p className="text-red-500 text-xs mt-2 text-center">{error}</p>}
                      {createdStudent && <div className="mt-2 p-2 bg-green-50 text-green-700 text-xs rounded text-center">Öğrenci eklendi!</div>}
                  </div>
              </div>
          )}

          {showAddTeacherModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
                  <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-3xl shadow-2xl p-6 relative">
                      <button onClick={() => setShowAddTeacherModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={20} /></button>
                      <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><GraduationCap size={20} className="text-orange-600"/> Yeni Öğretmen</h3>
                      <form onSubmit={handleAddTeacher} className="space-y-3">
                          <input type="text" placeholder="Ad Soyad" value={newTeacherName} onChange={e => setNewTeacherName(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                          <div className="grid grid-cols-2 gap-2">
                              <input type="text" placeholder="Kullanıcı Adı" value={newTeacherUsername} onChange={e => setNewTeacherUsername(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                              <input type="text" placeholder="Şifre" value={newTeacherPassword} onChange={e => setNewTeacherPassword(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                          </div>
                          <input type="text" placeholder="Sınıflar (8-A, 8-B)" value={assignedClasses} onChange={e => setAssignedClasses(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border rounded-xl text-sm" />
                          <button type="submit" className="w-full py-3 bg-orange-600 text-white rounded-xl font-bold hover:bg-orange-700">Öğretmen Kaydet</button>
                      </form>
                      {createdTeacher && <div className="mt-2 p-2 bg-green-50 text-green-700 text-xs rounded text-center">Öğretmen eklendi!</div>}
                  </div>
              </div>
          )}

          {/* Reward Toast */}
          {rewardMessage && (
              <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white px-6 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-in slide-in-from-bottom-4 z-[70]">
                  <Gift size={20} className="text-yellow-400 animate-bounce" />
                  <span className="font-bold text-sm">{rewardMessage}</span>
              </div>
          )}

      </div>
    </Layout>
  );
};

// Simple icon for AI section
const SparklesIcon = () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="url(#paint0_linear)" />
        <defs>
            <linearGradient id="paint0_linear" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60A5FA" />
                <stop offset="1" stopColor="#A78BFA" />
            </linearGradient>
        </defs>
    </svg>
);

export default SchoolManagement;
