
export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  image?: string; // base64 string
  isError?: boolean;
}

export interface Task {
  id: string;
  title: string;
  subject: string;
  completed: boolean;
  dueDate: string; // ISO date string
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface UserStats {
  streak: number;
  points: number;
  tasksCompleted: number;
  targetNet?: number;
  currentNet?: number;
  targetSchool?: string;
  weeklyProgress?: number[];
}

export interface Question {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  topic?: string; 
  image?: string; 
}

export interface QuizResult {
  totalQuestions: number;
  correctCount: number;
  score: number;
}

export interface PastExamResult {
  id: string;
  date: string;
  subject: string; 
  score: number;
  correctCount: number;
  totalQuestions: number;
  type: 'subject' | 'general';
  duration?: number;
}

export interface MistakeRecord {
    id: string;
    studentId: string;
    image: string;
    subject: string;
    topic: string;
    notes: string;
    createdAt: string;
    reviewCount: number;
    nextReviewDate: string;
    status: 'pending' | 'learned';
}

// --- NEW FLASHCARD TYPES ---
export interface Flashcard {
    id: string;
    front: string; // Term or Question
    back: string;  // Definition or Answer
    status: 'new' | 'learning' | 'mastered';
}

export interface FlashcardDeck {
    id: string;
    userId: string;
    title: string;
    subject: string;
    cards: Flashcard[];
    createdAt: string;
    masteryLevel: number; // 0-100 percentage
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  iconName: string; 
  condition: (stats: UserStats) => boolean;
  colorClass: string;
}

export interface SystemLog {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success'; 
  status: 'pending' | 'resolved'; 
  schoolId?: string; 
  message: string;
  details?: string; 
  timestamp: string;
  user?: string;
  ip?: string;
  path?: string;
}

export interface AppConfig {
    appName: string;
    appLogo?: string;
    examDates: {
        LGS: string;
        YKS: string;
    };
    themeColor: string;
    maintenanceMode: boolean;
}

export interface AcademicRecord {
    year: string;
    grade: string;
    classroom: string;
    avgScore: number;
    absencesCount: number;
    finalStatus: 'passed' | 'failed';
    teacherNote?: string;
}

// --- UPDATED AUTH & ROLES FOR BUSINESS MODEL ---
export type UserRole = 'owner' | 'school_admin' | 'student' | 'pro_student' | 'teacher';
export type ExamType = 'LGS' | 'YKS';
// Added 'guest' to PlanType to resolve type mismatch errors in authService and usageService
export type PlanType = 'free' | 'starter' | 'pro' | 'elite' | 'school' | 'guest'; // Updated tiers

export interface APIUsageStats {
    totalTokens: number;
    requests: number;
    lastActive: string;
    costEstimate: number;
}

export interface User {
  id: string;
  username: string;
  password?: string; 
  name: string;
  role: UserRole;
  planType?: PlanType; // Starter, Pro, Elite
  examType?: ExamType;
  schoolId?: string; 
  assignedClasses?: string[]; 
  joinDate?: string; 
  subscriptionEndDate?: string; 
  status: 'active' | 'pending' | 'rejected' | 'graduated'; 
  grade?: string;
  city?: string;
  target?: string;
  email?: string; 
  phone?: string; 
  logo?: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  absences?: string[]; 
  academicHistory?: AcademicRecord[];
  activeSessionId?: string; 
  lastIp?: string; 
  // Usage tracking
  liveMinutesUsedToday?: number;
  apiUsage?: APIUsageStats; // Added for Owner Dashboard
  // Added studentQuota to fix error in LoginPage.tsx where it's being passed to authService.updateUser
  studentQuota?: number;
}

export interface Student {
  id: string;
  name: string;
  username: string;
  avgScore: number;
  completedTests: number;
  weakTopics: string[];
  status: 'excellent' | 'good' | 'average' | 'struggling';
  schoolId?: string; 
  classroom?: string;     
  schoolNumber?: string;  
  advisorTeacher?: string; 
  lastActive?: string; 
  totalMinutesSpent?: number;
  totalQuestionsSolved?: number;
  examType?: ExamType;
  absences: string[];
  academicHistory?: AcademicRecord[];
}

export interface Assignment {
  id: string;
  teacherId: string;
  title: string;
  subject: string;
  type: 'homework' | 'quiz'; 
  topic?: string; 
  classes: string[]; 
  targetStudents?: string[]; 
  dueDate: string;
  description?: string;
  createdAt: string;
  attachment?: string;
  attachmentName?: string;
}

export interface AssignmentResult {
  assignmentId: string;
  studentId: string;
  studentName: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  status: 'completed' | 'pending';
  completedAt?: string;
}

export interface TeacherMessage {
  id: string;
  teacherId: string;
  teacherName: string;
  content: string;
  recipients: string[]; 
  targetSummary: string; 
  createdAt: string;
}

export interface SchoolAnnouncement {
  id: string;
  schoolId: string;
  title: string;
  content: string;
  date: string;
  type: 'info' | 'alert' | 'event';
}

export interface SchoolEvent {
  id: string;
  schoolId: string;
  title: string;
  date: string;
  type: 'exam' | 'meeting' | 'holiday';
}

export enum Subject {
  GENERAL = 'Genel Deneme',
  TURKISH = 'Türkçe',
  MATH = 'Matematik',
  HISTORY = 'Tarih / İnkılap',
  GEOGRAPHY = 'Coğrafya',
  PHILOSOPHY = 'Felsefe',
  RELIGION = 'Din Kültürü',
  ENGLISH = 'İngilizce',
  SCIENCE = 'Fen Bilimleri',
  PHYSICS = 'Fizik',
  CHEMISTRY = 'Kimya',
  BIOLOGY = 'Biyoloji',
  LITERATURE = 'Edebiyat',
  OTHER = 'Diğer'
}
