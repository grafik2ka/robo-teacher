
import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import { Student, User, Assignment, Subject, TeacherMessage, AssignmentResult, Question, AcademicRecord } from '../types';
import { generateClassAnalysis, generateLGSQuiz } from '../services/geminiService';
import { authService } from '../services/authService';
import MathText from '../components/MathText';
import { 
    Users, TrendingUp, AlertTriangle, CheckCircle, BrainCircuit, 
    BarChart, ChevronDown, ChevronUp, Lock, PlusCircle, ClipboardList, 
    Calendar, Trash2, BookOpen, MessageSquare, Send, Trophy, Medal, 
    Award, Target, FileQuestion, UserPlus, FileText, Check, X, Clock, 
    HelpCircle, LayoutDashboard, Search, Bell, MoreVertical, Filter,
    GraduationCap, PenTool, Table2, ArrowRight, Printer, FileDown, Scissors,
    School, Upload, File, Edit3, Eye, Layers, Mail, List, Save, Download, History
} from 'lucide-react';

interface TeacherDashboardProps {
    currentUser: User;
}

// Available Subjects
const MIDDLE_SCHOOL_SUBJECTS = [Subject.MATH, Subject.SCIENCE, Subject.TURKISH, Subject.HISTORY, Subject.ENGLISH, Subject.RELIGION];
const HIGH_SCHOOL_SUBJECTS = [Subject.MATH, Subject.TURKISH, Subject.PHYSICS, Subject.CHEMISTRY, Subject.BIOLOGY, Subject.LITERATURE, Subject.HISTORY, Subject.GEOGRAPHY, Subject.PHILOSOPHY, Subject.RELIGION, Subject.ENGLISH];

// --- COMPREHENSIVE CURRICULUM TOPICS DATABASE ---
const TOPIC_DATABASE: Record<string, Record<string, string[]>> = {
    // --- ORTAOKUL (5, 6, 7) ---
    '5': {
        [Subject.MATH]: ['Doğal Sayılar', 'Doğal Sayılarla İşlemler', 'Kesirler', 'Ondalık Gösterim', 'Yüzdeler', 'Temel Geometrik Kavramlar', 'Veri Toplama'],
        [Subject.SCIENCE]: ['Güneş, Dünya ve Ay', 'Canlılar Dünyası', 'Kuvvetin Ölçülmesi', 'Madde ve Değişim', 'Işığın Yayılması', 'İnsan ve Çevre', 'Elektrik Devreleri'],
        [Subject.TURKISH]: ['Sözcükte Anlam', 'Cümlede Anlam', 'Paragraf', 'Kök ve Ekler', 'Ses Bilgisi', 'Noktalama İşaretleri'],
        [Subject.ENGLISH]: ['Hello', 'My Town', 'Games and Hobbies', 'My Daily Routine', 'Health', 'Movies', 'Party Time', 'Fitness', 'Animal Shelter'],
        [Subject.HISTORY]: ['Birey ve Toplum', 'Kültür ve Miras', 'İnsanlar, Yerler ve Çevreler', 'Bilim, Teknoloji ve Toplum']
    },
    '6': {
        [Subject.MATH]: ['Doğal Sayılarla İşlemler', 'Çarpanlar ve Katlar', 'Kümeler', 'Tam Sayılar', 'Kesirlerle İşlemler', 'Ondalık Gösterim', 'Oran', 'Cebirsel İfadeler', 'Veri Analizi', 'Açılar'],
        [Subject.SCIENCE]: ['Güneş Sistemi ve Tutulmalar', 'Vücudumuzdaki Sistemler', 'Kuvvet ve Hareket', 'Madde ve Isı', 'Ses ve Özellikleri', 'Vücudumuzdaki Sistemler ve Sağlığı', 'Elektriğin İletimi'],
        [Subject.TURKISH]: ['Sözcükte Anlam', 'Cümlede Anlam', 'Paragraf', 'İsim ve Sıfat Tamlamaları', 'Zamirler', 'Edat, Bağlaç, Ünlem'],
        [Subject.ENGLISH]: ['Life', 'Yummy Breakfast', 'Downtown', 'Weather and Emotions', 'At the Fair', 'Vacation', 'Occupations', 'Detectives', 'Saving the Planet'],
        [Subject.HISTORY]: ['Biz ve Değerlerimiz', 'Tarihe Yolculuk', 'Yeryüzünde Yaşam', 'Bilim ve Teknoloji Hayatımızda', 'Üretim, Dağıtım ve Tüketim']
    },
    '7': {
        [Subject.MATH]: ['Tam Sayılarla İşlemler', 'Rasyonel Sayılar', 'Cebirsel İfadeler', 'Eşitlik ve Denklem', 'Oran ve Orantı', 'Yüzdeler', 'Doğrular ve Açılar', 'Çokgenler', 'Çember ve Daire', 'Veri Analizi'],
        [Subject.SCIENCE]: ['Güneş Sistemi ve Ötesi', 'Hücre ve Bölünmeler', 'Kuvvet ve Enerji', 'Saf Madde ve Karışımlar', 'Işığın Madde ile Etkileşimi', 'Canlılarda Üreme', 'Elektrik Devreleri'],
        [Subject.TURKISH]: ['Sözcükte Anlam', 'Cümlede Anlam', 'Paragraf', 'Fiiller (Kip ve Kişi)', 'Zarflar', 'Yazım ve Noktalama'],
        [Subject.ENGLISH]: ['Appearance and Personality', 'Sports', 'Biographies', 'Wild Animals', 'Television', 'Celebrations', 'Dreams', 'Public Buildings', 'Environment'],
        [Subject.HISTORY]: ['İletişim ve İnsan İlişkileri', 'Türk Tarihinde Yolculuk', 'Ülkemizde Nüfus', 'Zaman İçinde Bilim', 'Ekonomi ve Sosyal Hayat']
    },
    // --- LGS (8. Sınıf) ---
    '8': {
        [Subject.MATH]: ["Çarpanlar ve Katlar", "Üslü İfadeler", "Kareköklü İfadeler", "Veri Analizi", "Basit Olayların Olma Olasılığı", "Cebirsel İfadeler ve Özdeşlikler", "Doğrusal Denklemler", "Eşitsizlikler", "Üçgenler", "Eşlik ve Benzerlik", "Dönüşüm Geometrisi", "Geometrik Cisimler"],
        [Subject.SCIENCE]: ["Mevsimler ve İklim", "DNA ve Genetik Kod", "Basınç", "Madde ve Endüstri", "Basit Makineler", "Enerji Dönüşümleri", "Elektrik Yükleri ve Enerjisi"],
        [Subject.TURKISH]: ["Sözcükte Anlam", "Cümlede Anlam", "Paragrafta Anlam", "Sözel Mantık", "Fiilimsiler", "Cümlenin Ögeleri", "Fiilde Çatı", "Cümle Türleri", "Yazım ve Noktalama", "Anlatım Bozuklukları"],
        [Subject.HISTORY]: ["Bir Kahraman Doğuyor", "Milli Uyanış", "Ya İstiklal Ya Ölüm", "Atatürkçülük ve Çağdaşlaşan Türkiye", "Demokratikleşme Çabaları", "Atatürk Dönemi Dış Politika", "Atatürk'ün Ölümü ve Sonrası"],
        [Subject.ENGLISH]: ["Friendship", "Teen Life", "In The Kitchen", "On The Phone", "The Internet", "Adventures", "Tourism", "Chores", "Science", "Natural Forces"],
        [Subject.RELIGION]: ["Kader İnancı", "Zekat ve Sadaka", "Din ve Hayat", "Hz. Muhammed'in Örnekliği", "Kur'an-ı Kerim ve Özellikleri"]
    },
    // --- LİSE (9, 10, 11) ---
    '9': {
        [Subject.MATH]: ['Mantık', 'Kümeler', 'Denklem ve Eşitsizlikler', 'Üçgenler', 'Veri'],
        [Subject.PHYSICS]: ['Fizik Bilimine Giriş', 'Madde ve Özellikleri', 'Hareket ve Kuvvet', 'Enerji', 'Isı ve Sıcaklık', 'Elektrostatik'],
        [Subject.CHEMISTRY]: ['Kimya Bilimi', 'Atom ve Periyodik Sistem', 'Kimyasal Türler Arası Etkileşimler', 'Maddenin Halleri', 'Doğa ve Kimya'],
        [Subject.BIOLOGY]: ['Yaşam Bilimi Biyoloji', 'Hücre', 'Canlılar Dünyası'],
        [Subject.TURKISH]: ['Giriş', 'Hikaye', 'Şiir', 'Masal/Fabl', 'Roman', 'Tiyatro', 'Biyografi/Otobiyografi']
    },
    '10': {
        [Subject.MATH]: ['Sayma ve Olasılık', 'Fonksiyonlar', 'Polinomlar', 'İkinci Dereceden Denklemler', 'Dörtgenler ve Çokgenler', 'Katı Cisimler'],
        [Subject.PHYSICS]: ['Elektrik ve Manyetizma', 'Basınç ve Kaldırma Kuvveti', 'Dalgalar', 'Optik'],
        [Subject.CHEMISTRY]: ['Kimyanın Temel Kanunları', 'Karışımlar', 'Asitler, Bazlar ve Tuzlar', 'Kimya Her Yerde'],
        [Subject.BIOLOGY]: ['Hücre Bölünmeleri', 'Kalıtımın Genel İlkeleri', 'Ekosistem Ekolojisi ve Güncel Çevre Sorunları']
    },
    '11': {
        [Subject.MATH]: ['Trigonometri', 'Analitik Geometri', 'Fonksiyonlarda Uygulamalar', 'Denklem ve Eşitsizlik Sistemleri', 'Çember ve Daire', 'Uzay Geometri', 'Olasılık'],
        [Subject.PHYSICS]: ['Kuvvet ve Hareket (Vektör, Tork, Denge)', 'Elektrik ve Manyetizma (Elektriksel Kuvvet, Potansiyel, Manyetizma)'],
        [Subject.CHEMISTRY]: ['Modern Atom Teorisi', 'Gazlar', 'Sıvı Çözeltiler', 'Kimyasal Tepkimelerde Enerji', 'Kimyasal Tepkimelerde Hız', 'Kimyasal Tepkimelerde Denge'],
        [Subject.BIOLOGY]: ['İnsan Fizyolojisi (Denetleyici ve Düzenleyici Sistemler, Destek ve Hareket, Sindirim, Dolaşım, Solunum, Boşaltım, Üreme)'],
        [Subject.HISTORY]: ['Değişen Dünya Dengeleri', 'Değişim Çağında Avrupa ve Osmanlı', 'Uluslararası İlişkilerde Denge Stratejisi']
    },
    // --- YKS (12. Sınıf) ---
    '12': {
        [Subject.MATH]: ["Üstel ve Logaritmik Fonksiyonlar", "Diziler", "Trigonometri", "Limit ve Süreklilik", "Türev", "İntegral", "Analitik Geometri", "Çemberin Analitik İncelenmesi"],
        [Subject.PHYSICS]: ["Çembersel Hareket", "Basit Harmonik Hareket", "Dalga Mekaniği", "Atom Fiziğine Giriş ve Radyoaktivite", "Modern Fizik", "Modern Fiziğin Teknolojideki Uygulamaları"],
        [Subject.CHEMISTRY]: ["Kimya ve Elektrik", "Karbon Kimyasına Giriş", "Organik Bileşikler", "Enerji Kaynakları ve Bilimsel Gelişmeler"],
        [Subject.BIOLOGY]: ["Genden Proteine", "Canlılarda Enerji Dönüşümleri (Fotosentez, Kemosentez, Solunum)", "Bitki Biyolojisi", "Canlılar ve Çevre"],
        [Subject.TURKISH]: ["Sözcükte Anlam", "Cümlede Anlam", "Paragraf", "Dil Bilgisi (Karma)", "Yazım ve Noktalama", "Anlatım Bozuklukları"],
        [Subject.LITERATURE]: ["İslamiyet Öncesi Türk Edebiyatı", "Halk Edebiyatı", "Divan Edebiyatı", "Tanzimat Edebiyatı", "Servet-i Fünun ve Fecr-i Ati", "Milli Edebiyat", "Cumhuriyet Dönemi"],
        [Subject.HISTORY]: ["20. Yüzyıl Başlarında Osmanlı", "Milli Mücadele", "Atatürkçülük ve Türk İnkılabı", "İki Savaş Arasındaki Dönem", "II. Dünya Savaşı ve Sonrası"],
        [Subject.GEOGRAPHY]: ["Doğa ve İnsan", "Dünya'nın Şekli ve Hareketleri", "İklim Bilgisi", "Yer'in Şekillenmesi", "Nüfus ve Yerleşme", "Türkiye Coğrafyası", "Ekonomik Faaliyetler", "Bölgeler ve Ülkeler"]
    }
};

// Generic Fallback Topics
const GENERIC_TOPICS = ['Genel Tekrar', 'Karma Konular', 'Dönem Sonu Değerlendirme', 'Deneme Sınavı'];

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ currentUser }) => {
  // Navigation & UI State
  const [activeSection, setActiveSection] = useState<'overview' | 'students' | 'assignments' | 'gradebook' | 'messages' | 'print_exam'>('overview');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  // Grade State (5-12) - Default to 8 for LGS context
  const [selectedGrade, setSelectedGrade] = useState<string>('8'); 

  // Analysis State
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Data States
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [messages, setMessages] = useState<TeacherMessage[]>([]);
  
  // GRADEBOOK STATE (New)
  const [gradeData, setGradeData] = useState<Record<string, Record<string, number | string>>>({});
  const [isSavingGrades, setIsSavingGrades] = useState(false);

  // Actions State
  const [isCreatingAssignment, setIsCreatingAssignment] = useState(false);
  const [selectedReport, setSelectedReport] = useState<Assignment | null>(null);
  const [reportData, setReportData] = useState<AssignmentResult[]>([]);
  const [selectedStudentForHistory, setSelectedStudentForHistory] = useState<Student | null>(null);

  // Assignment Form State
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newAssignmentSubject, setNewAssignmentSubject] = useState<Subject>(Subject.MATH);
  const [newAssignmentType, setNewAssignmentType] = useState<'homework' | 'quiz'>('homework');
  const [newAssignmentTopic, setNewAssignmentTopic] = useState('');
  const [newAssignmentClasses, setNewAssignmentClasses] = useState<string[]>([]);
  const [newAssignmentDueDate, setNewAssignmentDueDate] = useState('');
  const [selectedFile, setSelectedFile] = useState<{name: string, data: string} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Message Form State
  const [messageContent, setMessageContent] = useState('');
  const [recipientType, setRecipientType] = useState<'class' | 'individual'>('class');
  const [selectedMessageClasses, setSelectedMessageClasses] = useState<string[]>([]);
  const [selectedMessageStudents, setSelectedMessageStudents] = useState<string[]>([]);

  // --- PRINT EXAM STATES ---
  const [printConfig, setPrintConfig] = useState({
      title: 'Konu Tarama Sınavı',
      schoolName: '',
      schoolLogo: '',
      subject: Subject.MATH,
      topic: '',
      difficulty: 'Orta',
      questionCount: 10
  });
  const [generatedExamQuestions, setGeneratedExamQuestions] = useState<Question[]>([]);
  const [isGeneratingExam, setIsGeneratingExam] = useState(false);
  const [showPrintPreview, setShowPrintPreview] = useState(false);

  // --- INITIAL DATA LOAD ---
  useEffect(() => {
      refreshData();
      
      // Auto-fetch school details for print config
      if (currentUser.schoolId) {
          const school = authService.getSchoolById(currentUser.schoolId);
          if (school) {
              setPrintConfig(prev => ({
                  ...prev,
                  schoolName: school.name,
                  schoolLogo: school.logo || ''
              }));
          }
      }
  }, [currentUser]);

  // Handle grade change - update default subjects
  useEffect(() => {
      const numGrade = parseInt(selectedGrade);
      const isHighSchool = numGrade >= 9;
      // Reset subject if it doesn't match the new grade level
      const currentSubjects = isHighSchool ? HIGH_SCHOOL_SUBJECTS : MIDDLE_SCHOOL_SUBJECTS;
      if (!currentSubjects.includes(newAssignmentSubject) && newAssignmentSubject !== Subject.GENERAL) {
          setNewAssignmentSubject(currentSubjects[0]);
      }
      setPrintConfig(prev => ({ ...prev, subject: currentSubjects[0] }));
  }, [selectedGrade]);

  const refreshData = () => {
      if (!currentUser) return;

      if (currentUser.role === 'school_admin') {
          setStudents(authService.getStudentsForSchool(currentUser.id));
      } else if (currentUser.role === 'teacher' && currentUser.schoolId && currentUser.assignedClasses) {
          setStudents(authService.getStudentsForTeacher(currentUser.schoolId, currentUser.assignedClasses));
          setAssignments(authService.getAssignmentsForTeacher(currentUser.id));
          setMessages(authService.getMessagesSentByTeacher(currentUser.id));
      }
  };

  // Initialize Gradebook Data once students/assignments are loaded
  useEffect(() => {
      if (students.length > 0 && assignments.length > 0 && Object.keys(gradeData).length === 0) {
          const initialGrades: Record<string, Record<string, number | string>> = {};
          
          students.forEach(student => {
              initialGrades[student.id] = {};
              assignments.forEach(assign => {
                  // Mock: Random grade or empty if it's new
                  // In a real app, this would come from authService.getGrades()
                  // Using deterministic pseudo-random based on ID char codes to keep it stable but random-looking
                  const hash = (student.id + assign.id).split('').reduce((a,b)=>a+b.charCodeAt(0),0);
                  const randomScore = hash % 50 + 50; // Score between 50-100
                  initialGrades[student.id][assign.id] = randomScore > 55 ? randomScore : '';
              });
          });
          setGradeData(initialGrades);
      }
  }, [students, assignments]);

  const handleGradeChange = (studentId: string, assignmentId: string, value: string) => {
      setGradeData(prev => ({
          ...prev,
          [studentId]: {
              ...prev[studentId],
              [assignmentId]: value
          }
      }));
  };

  const handleSaveGrades = () => {
      setIsSavingGrades(true);
      // Simulate API call
      setTimeout(() => {
          setIsSavingGrades(false);
          // Alert or Toast could go here
      }, 1000);
  };

  const calculateStudentAverage = (studentId: string) => {
      const grades = gradeData[studentId];
      if (!grades) return '-';
      
      const scores = Object.values(grades)
          .map(v => parseInt(v as string))
          .filter(v => !isNaN(v));
      
      if (scores.length === 0) return '-';
      return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  };

  const getAvailableSubjects = (gradeStr: string) => {
      const num = parseInt(gradeStr);
      return num >= 9 ? HIGH_SCHOOL_SUBJECTS : MIDDLE_SCHOOL_SUBJECTS;
  };

  // Helper to get topics based on grade and subject
  const getTopics = (grade: string, subject: Subject): string[] => {
      if (subject === Subject.GENERAL) return [];
      
      const gradeTopics = TOPIC_DATABASE[grade];
      if (gradeTopics && gradeTopics[subject]) {
          return gradeTopics[subject];
      }
      
      // Fallback for missing mapping
      return GENERIC_TOPICS;
  };

  // --- ANALYTICS ACTIONS ---
  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await generateClassAnalysis(students);
    setAnalysis(result);
    setIsAnalyzing(false);
  };

  // --- PRINT EXAM ACTIONS ---
  const handleGeneratePrintableExam = async () => {
      setIsGeneratingExam(true);
      // Pass the selected grade to the generator
      const fullTopic = printConfig.topic || 'Genel Tekrar';
      
      try {
          // Pass the requested question count
          const questions = await generateLGSQuiz(printConfig.subject, printConfig.difficulty, fullTopic, selectedGrade, printConfig.questionCount);
          
          if (questions && questions.length > 0) {
              setGeneratedExamQuestions(questions);
              setShowPrintPreview(true);
          } else {
              alert("Sınav oluşturulamadı. Lütfen tekrar deneyin veya soru sayısını azaltın.");
          }
      } catch (e) {
          alert("Bir hata oluştu.");
      } finally {
          setIsGeneratingExam(false);
      }
  };

  const handlePrint = () => {
      window.print();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
          if (file.type !== 'application/pdf') {
              alert("Lütfen sadece PDF dosyası yükleyin.");
              return;
          }
          if (file.size > 1024 * 1024) { 
              alert("Dosya boyutu 1MB'dan küçük olmalıdır (Sistem limiti).");
              return;
          }
          const reader = new FileReader();
          reader.onloadend = () => {
              setSelectedFile({
                  name: file.name,
                  data: reader.result as string
              });
          };
          reader.readAsDataURL(file);
      }
  };

  // --- ASSIGNMENT ACTIONS ---
  const handleCreateAssignment = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newAssignmentTitle || !newAssignmentDueDate || newAssignmentClasses.length === 0) return;

      let finalTopic = newAssignmentTopic;
      if (newAssignmentSubject === Subject.GENERAL) finalTopic = "Tüm Dersler (Genel Deneme)";
      if (!finalTopic || finalTopic === "") finalTopic = "Genel";

      const newAssignment: Assignment = {
          id: Date.now().toString(),
          teacherId: currentUser.id,
          title: newAssignmentTitle,
          subject: newAssignmentSubject,
          type: newAssignmentType,
          topic: finalTopic,
          classes: newAssignmentClasses,
          targetStudents: [], // For now assuming class-based assignments
          dueDate: newAssignmentDueDate,
          createdAt: new Date().toISOString(),
          // Add PDF if selected
          attachment: selectedFile?.data,
          attachmentName: selectedFile?.name
      };

      authService.createAssignment(newAssignment);
      setAssignments([newAssignment, ...assignments]);
      
      // Update Gradebook structure for new assignment
      const updatedGradeData = { ...gradeData };
      students.forEach(s => {
          if (!updatedGradeData[s.id]) updatedGradeData[s.id] = {};
          updatedGradeData[s.id][newAssignment.id] = '';
      });
      setGradeData(updatedGradeData);

      // Reset Form
      setIsCreatingAssignment(false);
      setNewAssignmentTitle('');
      setNewAssignmentType('homework');
      setNewAssignmentTopic('');
      setNewAssignmentClasses([]);
      setNewAssignmentDueDate('');
      setSelectedFile(null);
  };

  const openReport = (assignment: Assignment) => {
      let involvedStudents: Student[] = [];
      if (assignment.classes && assignment.classes.length > 0) {
          involvedStudents = students.filter(s => s.classroom && assignment.classes.includes(s.classroom));
      }
      const results = authService.getAssignmentResults(assignment.id, involvedStudents);
      setReportData(results);
      setSelectedReport(assignment);
  };

  // --- MESSAGE ACTIONS ---
  const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if (!messageContent.trim()) return;

      let recipients: string[] = [];
      let targetSummary = '';

      if (recipientType === 'class') {
          if (selectedMessageClasses.length === 0) return;
          const targetStudents = students.filter(s => s.classroom && selectedMessageClasses.includes(s.classroom));
          recipients = targetStudents.map(s => s.id);
          targetSummary = selectedMessageClasses.join(', ') + ' Sınıfları';
      } else {
          if (selectedMessageStudents.length === 0) return;
          recipients = selectedMessageStudents;
          targetSummary = `${recipients.length} Öğrenciye Özel`;
      }

      const newMessage: TeacherMessage = {
          id: Date.now().toString(),
          teacherId: currentUser.id,
          teacherName: currentUser.name,
          content: messageContent,
          recipients,
          targetSummary,
          createdAt: new Date().toISOString()
      };

      authService.sendTeacherMessage(newMessage);
      setMessages([newMessage, ...messages]);
      setMessageContent('');
      setSelectedMessageClasses([]);
      setSelectedMessageStudents([]);
  };

  // --- HELPER FUNCTIONS ---
  const calculateClassAvg = () => {
    if (students.length === 0) return 0;
    const total = students.reduce((acc, curr) => acc + curr.avgScore, 0);
    return Math.round(total / students.length);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-100';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-100';
      case 'average': return 'text-orange-600 bg-orange-50 border-orange-100';
      case 'struggling': return 'text-red-600 bg-red-50 border-red-100';
      default: return 'text-slate-600 bg-slate-50';
    }
  };

  const StatCard = ({ title, value, icon: Icon, color, trend }: any) => (
      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className={`absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity ${color}`}>
              <Icon size={64} />
          </div>
          <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                  <div className={`p-2 rounded-lg ${color} bg-opacity-10 text-current`}>
                      <Icon size={18} />
                  </div>
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</span>
              </div>
              <h3 className="text-2xl font-black text-slate-800 dark:text-white mb-1">{value}</h3>
              {trend && <p className="text-xs font-medium text-green-500">{trend}</p>}
          </div>
      </div>
  );

  return (
    <Layout title="ÖĞRETMEN PORTALI" noScroll>
      
      {/* Student History Modal */}
      {selectedStudentForHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in zoom-in-95 duration-200">
              <div className="bg-white dark:bg-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                  <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
                      <div>
                          <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                              <History size={20} className="text-blue-500" />
                              {selectedStudentForHistory.name} - Akademik Geçmiş
                          </h3>
                          <p className="text-xs text-slate-500">Öğrencinin geçmiş yıllardaki performans verileri.</p>
                      </div>
                      <button onClick={() => setSelectedStudentForHistory(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-500">
                          <X size={20} />
                      </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
                      {selectedStudentForHistory.academicHistory && selectedStudentForHistory.academicHistory.length > 0 ? (
                          <div className="space-y-4">
                              {selectedStudentForHistory.academicHistory.map((record: AcademicRecord, index) => (
                                  <div key={index} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex justify-between items-center">
                                      <div>
                                          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{record.year} Eğitim Yılı</p>
                                          <h4 className="font-bold text-slate-800 dark:text-white text-lg">{record.grade} ({record.classroom})</h4>
                                      </div>
                                      <div className="text-right">
                                          <div className="flex flex-col items-end">
                                              <span className="text-xs text-slate-500">Yıl Sonu Ortalaması</span>
                                              <span className="text-xl font-black text-blue-600">{record.avgScore}</span>
                                          </div>
                                          <p className="text-[10px] text-slate-400 mt-1">{record.absencesCount} gün devamsızlık</p>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      ) : (
                          <div className="flex flex-col items-center justify-center h-48 text-slate-400">
                              <History size={48} className="mb-2 opacity-50" />
                              <p>Bu öğrenciye ait geçmiş yıl kaydı bulunmamaktadır.</p>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* Print Preview Modal */}
      {showPrintPreview && (
          <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex flex-col overflow-hidden animate-in fade-in duration-300">
              <div className="bg-slate-800 p-4 flex justify-between items-center text-white print:hidden shrink-0">
                  <div className="flex items-center gap-4">
                      <button onClick={() => setShowPrintPreview(false)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                          <X size={20} /> Kapat
                      </button>
                      <h2 className="font-bold text-lg">Sınav Önizleme ({generatedExamQuestions.length} Soru)</h2>
                  </div>
                  <button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg">
                      <Printer size={20} /> YAZDIR
                  </button>
              </div>
              
              <div className="flex-1 overflow-y-auto bg-slate-900 p-8 custom-scrollbar print:p-0 print:bg-white print:overflow-visible">
                  <div id="exam-paper" className="bg-white text-black w-[210mm] min-h-[297mm] mx-auto p-[15mm] shadow-2xl print:shadow-none print:w-full print:mx-0 font-serif relative">
                      <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-8">
                          {printConfig.schoolLogo && <img src={printConfig.schoolLogo} alt="Logo" className="h-16 w-auto" />}
                          <div className="text-center flex-1">
                              <h1 className="text-2xl font-bold uppercase">{printConfig.schoolName}</h1>
                              <h2 className="text-lg font-semibold mt-1">{printConfig.title}</h2>
                              <p className="text-sm mt-1">{printConfig.subject} - {printConfig.topic || 'Genel'} - {selectedGrade}. Sınıf</p>
                          </div>
                          <div className="w-24 border border-black p-2 text-center text-xs">
                              <p className="font-bold">AD SOYAD:</p>
                              <div className="h-4"></div>
                              <p className="font-bold">SINIF/NO:</p>
                          </div>
                      </div>

                      <div className="grid grid-cols-2 gap-8 gap-x-12">
                          {generatedExamQuestions.map((q, idx) => (
                              <div key={idx} className="break-inside-avoid mb-6">
                                  <div className="flex gap-2 font-bold mb-2">
                                      <span>{idx + 1}.</span>
                                      <div className="flex-1"><MathText text={q.questionText} /></div>
                                  </div>
                                  {q.image && (
                                      <div className="my-3 flex justify-center [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[150px]" dangerouslySetInnerHTML={{ __html: q.image }} />
                                  )}
                                  <div className="grid grid-cols-2 gap-2 text-sm pl-6">
                                      {q.options.map((opt, oIdx) => (
                                          <div key={oIdx} className="flex gap-1">
                                              <span className="font-bold">{String.fromCharCode(65 + oIdx)})</span>
                                              <MathText text={opt} />
                                          </div>
                                      ))}
                                  </div>
                              </div>
                          ))}
                      </div>
                      <div className="fixed bottom-4 left-0 right-0 text-center text-[10px] text-gray-400 print:block hidden">
                          Sınav Koçu AI tarafından oluşturulmuştur.
                      </div>
                  </div>
              </div>
          </div>
      )}

      {/* Report Modal */}
      {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
              <div className="bg-white dark:bg-slate-800 w-full max-w-4xl rounded-3xl shadow-2xl p-6 relative max-h-[90vh] overflow-hidden flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
                          <BarChart size={24} className="text-blue-500" /> Sınav Sonuç Raporu
                      </h3>
                      <button onClick={() => setSelectedReport(null)} className="text-slate-400 hover:text-slate-600"><X size={24}/></button>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto">
                      <table className="w-full text-left border-collapse">
                          <thead className="bg-slate-50 dark:bg-slate-700/50 sticky top-0">
                              <tr>
                                  <th className="p-4 text-xs font-bold text-slate-500">Öğrenci</th>
                                  <th className="p-4 text-xs font-bold text-slate-500">Doğru/Yanlış</th>
                                  <th className="p-4 text-xs font-bold text-slate-500">Puan</th>
                                  <th className="p-4 text-xs font-bold text-slate-500">Durum</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                              {reportData.map((res, idx) => (
                                  <tr key={idx}>
                                      <td className="p-4 font-medium text-slate-800 dark:text-white">{res.studentName}</td>
                                      <td className="p-4 text-sm text-slate-600 dark:text-slate-300">{res.correctCount} / {res.totalQuestions}</td>
                                      <td className="p-4">
                                          <div className="flex items-center gap-2">
                                              <div className="w-24 bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                                                  <div className={`h-full ${res.score >= 70 ? 'bg-green-500' : res.score >= 50 ? 'bg-orange-500' : 'bg-red-500'}`} style={{ width: `${res.score}%` }}></div>
                                              </div>
                                              <span className="font-bold text-sm">{res.score}</span>
                                          </div>
                                      </td>
                                      <td className="p-4">
                                          {res.status === 'completed' 
                                              ? <span className="text-xs bg-green-50 text-green-600 px-2 py-1 rounded font-bold">Tamamlandı</span>
                                              : <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded font-bold">Bekliyor</span>
                                          }
                                      </td>
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>
          </div>
      )}

      <div className="flex h-full bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-hidden print:hidden">
          
          <aside className={`flex flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} hidden md:flex`}>
              <div className="p-6 flex items-center justify-between">
                  {!isSidebarCollapsed && (
                      <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                          <GraduationCap size={24} />
                          <span className="font-black text-lg tracking-tighter">EDU.PANEL</span>
                      </div>
                  )}
                  <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 ml-auto">
                      {isSidebarCollapsed ? <LayoutDashboard size={20}/> : <LayoutDashboard size={20} className="rotate-90"/>}
                  </button>
              </div>

              <div className="px-4 mb-2">
                  <nav className="space-y-1">
                      {[
                          { id: 'overview', label: 'Genel Bakış', icon: LayoutDashboard },
                          { id: 'students', label: 'Öğrenciler', icon: Users },
                          { id: 'gradebook', label: 'Not Defteri', icon: Table2 },
                          { id: 'assignments', label: 'Ödev & Sınav', icon: ClipboardList },
                          { id: 'print_exam', label: 'Kağıt Sınav', icon: Printer },
                          { id: 'messages', label: 'Mesajlar', icon: MessageSquare }
                      ].map((item) => (
                          <button
                              key={item.id}
                              onClick={() => setActiveSection(item.id as any)}
                              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all font-medium text-sm ${
                                  activeSection === item.id 
                                  ? 'bg-purple-600 text-white shadow-lg shadow-purple-200 dark:shadow-none' 
                                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                              }`}
                          >
                              <item.icon size={20} />
                              {!isSidebarCollapsed && <span>{item.label}</span>}
                          </button>
                      ))}
                  </nav>
              </div>
          </aside>

          {/* MAIN CONTENT */}
          <main className="flex-1 overflow-y-auto custom-scrollbar relative flex flex-col">
              <header className="sticky top-0 z-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex justify-between items-center">
                  <h1 className="text-xl font-bold capitalize flex items-center gap-2">
                      {activeSection === 'overview' ? 'Sınıf Paneli' : 
                       activeSection === 'gradebook' ? 'Dijital Not Defteri' :
                       activeSection === 'assignments' ? 'Ödev Yönetimi' :
                       activeSection === 'print_exam' ? 'Yazılı Sınav Oluşturucu' :
                       activeSection === 'students' ? 'Öğrenci Listesi' :
                       activeSection === 'messages' ? 'Mesaj Merkezi' :
                       activeSection}
                  </h1>
              </header>

              <div className="p-6 pb-24 space-y-6">
                  {/* ... (Previous Sections) ... */}
                  {/* --- OVERVIEW --- */}
                  {activeSection === 'overview' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                              <StatCard title="Toplam Öğrenci" value={students.length} icon={Users} color="text-blue-600" />
                              <StatCard title="Sınıf Ortalaması" value={`${calculateClassAvg()} Puan`} icon={TrendingUp} color="text-green-600" trend="+2.4 Artış" />
                              <StatCard title="Bekleyen Ödev" value={assignments.length} icon={ClipboardList} color="text-orange-500" />
                              <StatCard title="Riskli Öğrenci" value={students.filter(s=>s.status==='struggling').length} icon={AlertTriangle} color="text-red-500" />
                          </div>
                          
                          {/* AI Analysis Box */}
                          <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
                              <div className="relative z-10">
                                  <h3 className="text-xl font-bold mb-2 flex items-center gap-2"><BrainCircuit /> Yapay Zeka Sınıf Analizi</h3>
                                  <p className="text-purple-100 text-sm mb-4">Öğrencilerin performans verilerine göre otomatik oluşturulan stratejik rapor.</p>
                                  {isAnalyzing ? (
                                      <div className="flex items-center gap-2 text-sm"><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Analiz yapılıyor...</div>
                                  ) : analysis ? (
                                      <div className="bg-white/10 p-4 rounded-xl text-sm leading-relaxed backdrop-blur-md border border-white/10 whitespace-pre-wrap">{analysis}</div>
                                  ) : (
                                      <button onClick={handleAnalyze} className="bg-white text-purple-600 px-6 py-2 rounded-xl font-bold text-sm hover:bg-purple-50 transition-colors">Analizi Başlat</button>
                                  )}
                              </div>
                          </div>
                      </div>
                  )}

                  {/* --- STUDENTS --- */}
                  {activeSection === 'students' && (
                      <div className="space-y-6 animate-in fade-in">
                          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm">
                              <table className="w-full text-left text-sm">
                                  <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 font-bold text-xs uppercase border-b">
                                      <tr>
                                          <th className="p-4">Öğrenci</th>
                                          <th className="p-4">Sınıf</th>
                                          <th className="p-4">Ortalama</th>
                                          <th className="p-4">Durum</th>
                                          <th className="p-4 text-right">İşlem</th>
                                      </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                      {students.map(student => (
                                          <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
                                              <td className="p-4 font-bold text-slate-800 dark:text-white pointer-events-auto cursor-pointer hover:text-blue-600" onClick={() => setSelectedStudentForHistory(student)}>
                                                  {student.name}
                                              </td>
                                              <td className="p-4 text-slate-500">{student.classroom}</td>
                                              <td className="p-4 font-mono font-bold text-blue-600">{student.avgScore}</td>
                                              <td className="p-4">
                                                  <span className={`text-[10px] px-2 py-1 rounded border font-bold uppercase ${getStatusColor(student.status)}`}>
                                                      {student.status === 'excellent' ? 'Mükemmel' : student.status === 'good' ? 'İyi' : student.status === 'struggling' ? 'Riskli' : 'Orta'}
                                                  </span>
                                              </td>
                                              <td className="p-4 text-right flex justify-end gap-2">
                                                  <button onClick={() => setSelectedStudentForHistory(student)} className="text-slate-500 hover:bg-slate-100 p-2 rounded-lg transition-colors" title="Geçmiş Kayıtlar">
                                                      <History size={16} />
                                                  </button>
                                                  <button onClick={() => { setActiveSection('messages'); setMessageContent(`Merhaba ${student.name}, `); setRecipientType('individual'); setSelectedMessageStudents([student.id]); }} className="text-purple-600 hover:bg-purple-50 p-2 rounded-lg transition-colors">
                                                      <Mail size={16} />
                                                  </button>
                                              </td>
                                          </tr>
                                      ))}
                                  </tbody>
                              </table>
                          </div>
                      </div>
                  )}

                  {/* ... (Other sections) ... */}
                  {/* --- GRADEBOOK (ENHANCED) --- */}
                  {activeSection === 'gradebook' && (
                      <div className="space-y-6 animate-in fade-in">
                          
                          <div className="flex justify-between items-center bg-white dark:bg-slate-800 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                              <div className="flex gap-2">
                                  <button onClick={handleSaveGrades} className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95 disabled:opacity-70">
                                      {isSavingGrades ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Save size={16} />} 
                                      {isSavingGrades ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}
                                  </button>
                                  <button className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 hover:bg-slate-200 dark:hover:bg-slate-600 transition-all">
                                      <Download size={16} /> Excel İndir
                                  </button>
                              </div>
                              <div className="text-xs text-slate-400">
                                  {students.length} Öğrenci • {assignments.length} Ödev
                              </div>
                          </div>

                          <div className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden flex flex-col max-h-[70vh]">
                              <div className="overflow-auto flex-1 relative custom-scrollbar">
                                  <table className="w-full text-left text-sm border-collapse">
                                      <thead className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 font-bold text-xs uppercase border-b z-20 sticky top-0">
                                          <tr>
                                              <th className="p-4 min-w-[200px] sticky left-0 bg-slate-50 dark:bg-slate-800 z-30 border-r border-slate-200 dark:border-slate-700 shadow-[4px_0_12px_-4px_rgba(0,0,0,0.1)]">
                                                  Öğrenci Listesi
                                              </th>
                                              {assignments.map(assign => (
                                                  <th key={assign.id} className="p-3 min-w-[120px] text-center border-l border-slate-100 dark:border-slate-700 group relative">
                                                      <div className="truncate w-24 mx-auto cursor-help" title={assign.title}>{assign.title}</div>
                                                      <div className="text-[9px] text-slate-400 font-normal mt-0.5">{new Date(assign.dueDate).toLocaleDateString()}</div>
                                                  </th>
                                              ))}
                                              <th className="p-4 min-w-[100px] text-center border-l bg-slate-100 dark:bg-slate-900 sticky right-0 z-20 shadow-[-4px_0_12px_-4px_rgba(0,0,0,0.1)]">ORT.</th>
                                          </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                                          {students.map(student => {
                                              const avg = calculateStudentAverage(student.id);
                                              const avgNum = typeof avg === 'number' ? avg : 0;
                                              
                                              return (
                                                  <tr key={student.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors group">
                                                      {/* Sticky Student Name */}
                                                      <td className="p-4 font-bold text-slate-800 dark:text-white sticky left-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 group-hover:bg-slate-50 dark:group-hover:bg-slate-700/30 z-10">
                                                          {student.name}
                                                          <div className="text-[10px] text-slate-400 font-normal">{student.classroom} - #{student.schoolNumber}</div>
                                                      </td>
                                                      
                                                      {/* Editable Grade Cells */}
                                                      {assignments.map((assign) => {
                                                          const val = gradeData[student.id]?.[assign.id] || '';
                                                          const numVal = parseInt(val as string);
                                                          return (
                                                              <td key={assign.id} className="p-1 text-center border-l border-slate-100 dark:border-slate-700 relative">
                                                                  <input 
                                                                    type="number" 
                                                                    min="0" 
                                                                    max="100" 
                                                                    value={val}
                                                                    onChange={(e) => handleGradeChange(student.id, assign.id, e.target.value)}
                                                                    className={`w-full h-10 text-center bg-transparent outline-none font-mono font-bold transition-colors focus:bg-blue-50 dark:focus:bg-blue-900/30 rounded-lg ${
                                                                        !val ? 'text-slate-300' :
                                                                        numVal < 50 ? 'text-red-500' : 
                                                                        numVal >= 85 ? 'text-green-600' : 'text-slate-700 dark:text-slate-200'
                                                                    }`}
                                                                    placeholder="-"
                                                                  />
                                                              </td>
                                                          );
                                                      })}
                                                      
                                                      {/* Row Average */}
                                                      <td className={`p-4 text-center border-l sticky right-0 bg-slate-50 dark:bg-slate-900 group-hover:bg-slate-100 dark:group-hover:bg-slate-800 transition-colors z-10 font-bold ${
                                                          typeof avg === 'number' ? (avg >= 85 ? 'text-green-600' : avg < 50 ? 'text-red-500' : 'text-blue-600') : 'text-slate-400'
                                                      }`}>
                                                          {avg}
                                                      </td>
                                                  </tr>
                                              );
                                          })}
                                      </tbody>
                                  </table>
                              </div>
                          </div>
                      </div>
                  )}

                  {/* ... (Assignments, Print Exam, Messages sections) ... */}
                  {/* --- ASSIGNMENTS --- */}
                  {activeSection === 'assignments' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                          {!isCreatingAssignment ? (
                              <>
                                  <button 
                                      onClick={() => setIsCreatingAssignment(true)}
                                      className="w-full py-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-purple-200 hover:brightness-110 transition-all"
                                  >
                                      <PlusCircle size={20} />
                                      Yeni Dijital Ödev / Sınav Oluştur
                                  </button>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {assignments.map(assignment => {
                                          const progress = Math.floor(Math.random() * 100); 
                                          return (
                                              <div key={assignment.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all group">
                                                  <div className="flex justify-between items-start mb-3">
                                                      <div>
                                                          <div className="flex gap-2 mb-1">
                                                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${assignment.type === 'quiz' ? 'bg-purple-50 text-purple-600 border-purple-100' : 'bg-blue-50 text-blue-600 border-blue-100'}`}>
                                                                  {assignment.type === 'quiz' ? 'SINAV' : 'ÖDEV'}
                                                              </span>
                                                              <span className="text-[10px] font-bold px-2 py-0.5 rounded border bg-slate-50 text-slate-500 border-slate-100">{assignment.subject}</span>
                                                          </div>
                                                          <h4 className="font-bold text-slate-800 dark:text-white text-sm line-clamp-1">{assignment.title}</h4>
                                                          {assignment.attachmentName && (
                                                              <div className="flex items-center gap-1 text-[10px] text-blue-500 mt-1">
                                                                  <FileText size={10} /> {assignment.attachmentName}
                                                              </div>
                                                          )}
                                                      </div>
                                                      <button onClick={() => openReport(assignment)} className="p-2 bg-slate-50 dark:bg-slate-700 rounded-lg text-slate-400 hover:text-blue-500 transition-colors">
                                                          <BarChart size={16} />
                                                      </button>
                                                  </div>
                                                  
                                                  <div className="mb-3">
                                                      <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                                                          <span>Teslim Durumu</span>
                                                          <span>%{progress}</span>
                                                      </div>
                                                      <div className="w-full bg-slate-100 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                                          <div className="bg-green-500 h-full rounded-full transition-all" style={{ width: `${progress}%` }}></div>
                                                      </div>
                                                  </div>

                                                  <div className="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-50 dark:border-slate-700 pt-2">
                                                      <span className="flex items-center gap-1"><Clock size={12}/> {new Date(assignment.dueDate).toLocaleDateString()}</span>
                                                      <span className="flex items-center gap-1"><Users size={12}/> {assignment.classes.length > 0 ? assignment.classes.join(', ') : 'Özel Grup'}</span>
                                                  </div>
                                              </div>
                                          )
                                      })}
                                  </div>
                              </>
                          ) : (
                              <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl animate-in zoom-in-95">
                                  <div className="flex justify-between items-center mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
                                      <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2">
                                          <BookOpen size={20} className="text-purple-500" />
                                          {newAssignmentType === 'quiz' ? 'AI Destekli Sınav Oluştur' : 'Yeni Ödev Ata'}
                                      </h3>
                                      <button onClick={() => setIsCreatingAssignment(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
                                  </div>

                                  <form onSubmit={handleCreateAssignment} className="space-y-4">
                                      
                                      {/* Grade Level Selector */}
                                      <div>
                                          <label className="text-xs font-bold text-slate-400 ml-1 mb-1 block">Hedef Sınıf Seviyesi</label>
                                          <select 
                                              value={selectedGrade} 
                                              onChange={(e) => setSelectedGrade(e.target.value)}
                                              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-purple-400"
                                          >
                                              <optgroup label="Ortaokul">
                                                  <option value="5">5. Sınıf</option>
                                                  <option value="6">6. Sınıf</option>
                                                  <option value="7">7. Sınıf</option>
                                                  <option value="8">8. Sınıf (LGS)</option>
                                              </optgroup>
                                              <optgroup label="Lise">
                                                  <option value="9">9. Sınıf</option>
                                                  <option value="10">10. Sınıf</option>
                                                  <option value="11">11. Sınıf</option>
                                                  <option value="12">12. Sınıf (YKS)</option>
                                              </optgroup>
                                          </select>
                                      </div>

                                      <div className="flex bg-slate-50 dark:bg-slate-700 p-1 rounded-xl w-full">
                                          <button type="button" onClick={() => setNewAssignmentType('homework')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${newAssignmentType === 'homework' ? 'bg-white dark:bg-slate-600 shadow text-slate-800 dark:text-white' : 'text-slate-400'}`}>Ödev / Dosya</button>
                                          <button type="button" onClick={() => setNewAssignmentType('quiz')} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${newAssignmentType === 'quiz' ? 'bg-white dark:bg-slate-600 shadow text-purple-600 dark:text-purple-400' : 'text-slate-400'}`}>Sınav (AI)</button>
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                          <div>
                                              <label className="text-xs font-bold text-slate-400 ml-1">Başlık</label>
                                              <input type="text" required placeholder="Örn: Konu Tarama 1" value={newAssignmentTitle} onChange={(e) => setNewAssignmentTitle(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-purple-400 mt-1" />
                                          </div>
                                          <div>
                                              <label className="text-xs font-bold text-slate-400 ml-1">Ders</label>
                                              <select 
                                                  value={newAssignmentSubject} 
                                                  onChange={(e) => {
                                                      setNewAssignmentSubject(e.target.value as Subject);
                                                      setNewAssignmentTopic(''); // Reset topic when subject changes
                                                  }} 
                                                  className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none focus:border-purple-400 mt-1"
                                              >
                                                  <option value={Subject.GENERAL}>Genel Deneme</option>
                                                  {getAvailableSubjects(selectedGrade).map(s => <option key={s} value={s}>{s}</option>)}
                                              </select>
                                          </div>
                                      </div>

                                      {/* PDF UPLOAD SECTION */}
                                      {newAssignmentType === 'homework' && (
                                          <div>
                                              <label className="text-xs font-bold text-slate-400 ml-1 mb-1 block">PDF Yükle (İsteğe Bağlı)</label>
                                              <div 
                                                onClick={() => fileInputRef.current?.click()}
                                                className="w-full p-4 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex flex-col items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
                                              >
                                                  {selectedFile ? (
                                                      <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
                                                          <FileText size={24} />
                                                          <span className="font-bold text-sm">{selectedFile.name}</span>
                                                      </div>
                                                  ) : (
                                                      <>
                                                          <Upload size={24} className="mb-2" />
                                                          <span className="text-xs font-bold">Ödev PDF'ini Seçmek İçin Tıkla</span>
                                                      </>
                                                  )}
                                                  <input 
                                                    type="file" 
                                                    ref={fileInputRef} 
                                                    onChange={handleFileSelect} 
                                                    accept="application/pdf" 
                                                    className="hidden" 
                                                  />
                                              </div>
                                          </div>
                                      )}

                                      {/* TOPIC SELECTION (CHANGED) */}
                                      <div>
                                          <label className="text-xs font-bold text-purple-500 ml-1">Konu / Ünite (AI İçin)</label>
                                          <div className="relative mt-1">
                                              <select
                                                  value={newAssignmentTopic}
                                                  onChange={(e) => setNewAssignmentTopic(e.target.value)}
                                                  className="w-full p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800 rounded-xl text-sm outline-none focus:border-purple-400 text-purple-700 dark:text-purple-300 appearance-none"
                                              >
                                                  <option value="">Genel (Karma)</option>
                                                  {getTopics(selectedGrade, newAssignmentSubject).map(t => (
                                                      <option key={t} value={t}>{t}</option>
                                                  ))}
                                              </select>
                                              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-purple-400">
                                                  <ChevronDown size={16} />
                                              </div>
                                          </div>
                                          <p className="text-[10px] text-slate-400 mt-1 ml-1">*Seçilen konudan AI özel soru üretecektir.</p>
                                      </div>

                                      <div>
                                          <label className="text-xs font-bold text-slate-400 ml-1 block mb-2">Hedef Sınıflar</label>
                                          <div className="flex flex-wrap gap-2">
                                              {currentUser.assignedClasses?.map(cls => (
                                                  <button type="button" key={cls} onClick={() => { if (newAssignmentClasses.includes(cls)) setNewAssignmentClasses(prev => prev.filter(c => c !== cls)); else setNewAssignmentClasses(prev => [...prev, cls]); }} className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${newAssignmentClasses.includes(cls) ? 'bg-purple-600 text-white border-purple-600' : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-500'}`}>{cls}</button>
                                              ))}
                                          </div>
                                      </div>

                                      <div>
                                          <label className="text-xs font-bold text-slate-400 ml-1">Son Teslim</label>
                                          <input type="date" required value={newAssignmentDueDate} onChange={(e) => setNewAssignmentDueDate(e.target.value)} className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none mt-1" />
                                      </div>

                                      <button type="submit" className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold shadow-lg hover:bg-purple-700 transition-all mt-4">
                                          {newAssignmentType === 'quiz' ? 'Sınavı Oluştur & Ata' : 'Ödevi Gönder'}
                                      </button>
                                  </form>
                              </div>
                          )}
                      </div>
                  )}

                  {/* --- PRINT EXAM SECTION (NEW) --- */}
                  {activeSection === 'print_exam' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-right-4">
                          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-xl">
                              <div className="flex items-center gap-3 mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
                                  <div className="p-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-2xl">
                                      <Printer size={24} />
                                  </div>
                                  <div>
                                      <h3 className="font-bold text-lg text-slate-800 dark:text-white">Kağıt Sınav Oluşturucu</h3>
                                      <p className="text-xs text-slate-500">Yazılı sınavlar için PDF formatında çıktı al.</p>
                                  </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 ml-1">Sınav Başlığı</label>
                                      <input 
                                          type="text" 
                                          value={printConfig.title} 
                                          onChange={(e) => setPrintConfig({...printConfig, title: e.target.value})}
                                          className="w-full p-3 mt-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
                                      />
                                  </div>
                                  
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 ml-1">Okul Adı (Başlık İçin)</label>
                                      <input 
                                          type="text" 
                                          value={printConfig.schoolName} 
                                          onChange={(e) => setPrintConfig({...printConfig, schoolName: e.target.value})}
                                          className="w-full p-3 mt-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
                                      />
                                  </div>

                                  {/* Curriculum Selector for Print Exam */}
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 ml-1 mb-1 block">Hedef Sınıf</label>
                                      <select 
                                          value={selectedGrade} 
                                          onChange={(e) => setSelectedGrade(e.target.value)}
                                          className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                                      >
                                          <optgroup label="Ortaokul">
                                              <option value="5">5. Sınıf</option>
                                              <option value="6">6. Sınıf</option>
                                              <option value="7">7. Sınıf</option>
                                              <option value="8">8. Sınıf</option>
                                          </optgroup>
                                          <optgroup label="Lise">
                                              <option value="9">9. Sınıf</option>
                                              <option value="10">10. Sınıf</option>
                                              <option value="11">11. Sınıf</option>
                                              <option value="12">12. Sınıf</option>
                                          </optgroup>
                                      </select>
                                  </div>

                                  <div>
                                      <label className="text-xs font-bold text-slate-400 ml-1">Ders</label>
                                      <select 
                                          value={printConfig.subject} 
                                          onChange={(e) => setPrintConfig({...printConfig, subject: e.target.value as Subject, topic: ''})}
                                          className="w-full p-3 mt-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
                                      >
                                          {getAvailableSubjects(selectedGrade).map(s => <option key={s} value={s}>{s}</option>)}
                                      </select>
                                  </div>

                                  {/* NEW: TOPIC SELECTION */}
                                  <div>
                                      <label className="text-xs font-bold text-slate-400 ml-1">Ünite / Konu</label>
                                      <div className="relative mt-1">
                                          <select
                                              value={printConfig.topic}
                                              onChange={(e) => setPrintConfig({...printConfig, topic: e.target.value})}
                                              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none appearance-none"
                                          >
                                              <option value="">Genel Tekrar</option>
                                              {getTopics(selectedGrade, printConfig.subject).map(t => (
                                                  <option key={t} value={t}>{t}</option>
                                              ))}
                                          </select>
                                          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                              <ChevronDown size={16} />
                                          </div>
                                      </div>
                                  </div>

                                  <div>
                                      <label className="text-xs font-bold text-slate-400 ml-1">Zorluk</label>
                                      <div className="flex mt-1 bg-slate-50 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
                                          {['Kolay', 'Orta', 'Zor'].map(d => (
                                              <button 
                                                  key={d} 
                                                  onClick={() => setPrintConfig({...printConfig, difficulty: d})}
                                                  className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${printConfig.difficulty === d ? 'bg-white dark:bg-slate-700 shadow text-slate-800 dark:text-white' : 'text-slate-400'}`}
                                              >
                                                  {d}
                                              </button>
                                          ))}
                                      </div>
                                  </div>

                                  <div>
                                      <label className="text-xs font-bold text-slate-400 ml-1">Soru Sayısı</label>
                                      <select 
                                          value={printConfig.questionCount} 
                                          onChange={(e) => setPrintConfig({...printConfig, questionCount: Number(e.target.value)})}
                                          className="w-full p-3 mt-1 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm"
                                      >
                                          <option value={10}>10 Soru</option>
                                          <option value={20}>20 Soru</option>
                                          <option value={40}>40 Soru</option>
                                          <option value={50}>50 Soru</option>
                                      </select>
                                  </div>
                              </div>

                              <button 
                                  onClick={handleGeneratePrintableExam} 
                                  disabled={isGeneratingExam}
                                  className="w-full mt-8 py-4 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 transition-all"
                              >
                                  {isGeneratingExam ? <div className="animate-spin w-5 h-5 border-2 border-white/30 border-t-white rounded-full"></div> : <FileDown size={20} />}
                                  <span>{isGeneratingExam ? 'SORULAR HAZIRLANIYOR...' : 'SINAV KAĞIDINI OLUŞTUR'}</span>
                              </button>
                          </div>
                      </div>
                  )}

                  {/* --- MESSAGES --- */}
                  {activeSection === 'messages' && (
                      <div className="space-y-6 animate-in fade-in">
                          <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-sm">
                              <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                                  <MessageSquare size={18} className="text-blue-500" /> Mesaj Gönder
                              </h3>
                              
                              <form onSubmit={handleSendMessage} className="space-y-4">
                                  <div className="flex bg-slate-50 dark:bg-slate-900 p-1 rounded-xl w-full">
                                      <button type="button" onClick={() => { setRecipientType('class'); setSelectedMessageStudents([]); }} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${recipientType === 'class' ? 'bg-white dark:bg-slate-700 shadow text-slate-800 dark:text-white' : 'text-slate-400'}`}>Sınıfa Gönder</button>
                                      <button type="button" onClick={() => { setRecipientType('individual'); setSelectedMessageClasses([]); }} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${recipientType === 'individual' ? 'bg-white dark:bg-slate-700 shadow text-slate-800 dark:text-white' : 'text-slate-400'}`}>Öğrenciye Gönder</button>
                                  </div>

                                  {recipientType === 'class' ? (
                                      <div>
                                          <label className="text-xs font-bold text-slate-400 ml-1 block mb-2">Hedef Sınıflar</label>
                                          <div className="flex flex-wrap gap-2">
                                              {currentUser.assignedClasses?.map(cls => (
                                                  <button type="button" key={cls} onClick={() => { if (selectedMessageClasses.includes(cls)) setSelectedMessageClasses(prev => prev.filter(c => c !== cls)); else setSelectedMessageClasses(prev => [...prev, cls]); }} className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all ${selectedMessageClasses.includes(cls) ? 'bg-blue-600 text-white border-blue-600' : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-500'}`}>{cls}</button>
                                              ))}
                                          </div>
                                      </div>
                                  ) : (
                                      <div>
                                          <label className="text-xs font-bold text-slate-400 ml-1">Öğrenci Seç</label>
                                          <select 
                                              onChange={(e) => {
                                                  const val = e.target.value;
                                                  if (val && !selectedMessageStudents.includes(val)) setSelectedMessageStudents([...selectedMessageStudents, val]);
                                              }}
                                              className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none"
                                          >
                                              <option value="">Listeden Seçiniz...</option>
                                              {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.classroom})</option>)}
                                          </select>
                                          <div className="flex flex-wrap gap-2 mt-2">
                                              {selectedMessageStudents.map(id => {
                                                  const st = students.find(s => s.id === id);
                                                  return st ? (
                                                      <span key={id} className="text-[10px] bg-blue-50 text-blue-600 px-2 py-1 rounded flex items-center gap-1">
                                                          {st.name} <button type="button" onClick={() => setSelectedMessageStudents(selectedMessageStudents.filter(sid => sid !== id))}><X size={10}/></button>
                                                      </span>
                                                  ) : null;
                                              })}
                                          </div>
                                      </div>
                                  )}

                                  <textarea 
                                      placeholder="Mesajınızı yazınız..."
                                      value={messageContent}
                                      onChange={e => setMessageContent(e.target.value)}
                                      className="w-full p-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm h-32 resize-none outline-none focus:border-blue-400"
                                  ></textarea>

                                  <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
                                      <Send size={16} /> GÖNDER
                                  </button>
                              </form>
                          </div>

                          <div className="mt-6">
                              <h3 className="text-xs font-bold text-slate-400 uppercase mb-3">Gönderilen Mesajlar</h3>
                              <div className="space-y-2">
                                  {messages.map(msg => (
                                      <div key={msg.id} className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
                                          <div className="flex justify-between items-start mb-1">
                                              <span className="text-xs font-bold text-blue-600">{msg.targetSummary}</span>
                                              <span className="text-[10px] text-slate-400">{new Date(msg.createdAt).toLocaleDateString()}</span>
                                          </div>
                                          <p className="text-sm text-slate-700 dark:text-slate-300">{msg.content}</p>
                                      </div>
                                  ))}
                                  {messages.length === 0 && <p className="text-center text-xs text-slate-400 py-4">Henüz mesaj gönderilmedi.</p>}
                              </div>
                          </div>
                      </div>
                  )}

              </div>
          </main>
      </div>
    </Layout>
  );
};

export default TeacherDashboard;
