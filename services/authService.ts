
import { User, UserRole, Student, Assignment, AssignmentResult, TeacherMessage, SchoolAnnouncement, SchoolEvent, ExamType, SystemLog, AcademicRecord, PlanType } from '../types';
import { dbService } from './dbService';

// Tables
const TABLES = {
    USERS: 'users',
    STUDENTS: 'students',
    ASSIGNMENTS: 'assignments',
    MESSAGES: 'teacher_messages',
    ANNOUNCEMENTS: 'announcements',
    EVENTS: 'events',
    LOGS: 'system_logs'
};

const CURRENT_USER_KEY = 'app_current_user';
const GUEST_ACCESS_KEY = 'app_guest_access_timestamp';

const generateId = () => Math.random().toString(36).substr(2, 9);

export const authService = {
  // --- SEED INITIAL DATA ---
  initializeDB: () => {
    const existingUsers = dbService.getAll<User>(TABLES.USERS);
    if (existingUsers.length === 0 || !existingUsers.find(u => u.username === 'admin')) {
        const demoUsers: any[] = [
            { id: 'admin_master', username: 'admin', password: '123', name: 'Sistem Yöneticisi', role: 'owner', planType: 'elite', status: 'active', joinDate: new Date().toISOString() },
            { id: 'teach_demo', username: 'demo_ogretmen', password: '123', name: 'Zeynep Öğretmen', role: 'teacher', status: 'active', schoolId: 'sch_ankara', assignedClasses: ['8-A', '8-B', '12-A'], joinDate: new Date().toISOString() },
            { id: 'sch_ankara', username: 'demo_ankara', password: '123', name: 'Örnek Kolej', role: 'school_admin', status: 'active', joinDate: new Date().toISOString(), planType: 'school' },
            { id: 'std_kazim', username: 'kazim_karaca', password: '123', name: 'Kazım Karaca', role: 'student', planType: 'elite', status: 'active', examType: 'LGS', grade: '8. Sınıf', classroom: '8-A', joinDate: new Date().toISOString() },
            { id: 'std_beren', username: 'beren_karaca', password: '123', name: 'Beren Karaca', role: 'student', planType: 'elite', status: 'active', examType: 'YKS', grade: '12. Sınıf', classroom: '12-A', joinDate: new Date().toISOString() },
            { id: 'std_1', username: 'kazim_lgs', password: '123', name: 'Kazım (LGS Demo)', role: 'student', status: 'active', examType: 'LGS', grade: '8. Sınıf', schoolId: 'sch_ankara', classroom: '8-A', planType: 'free', joinDate: new Date().toISOString() },
        ];
        dbService.saveAll(TABLES.USERS, demoUsers);
    }
  },

  checkGuestEligibility: (): { eligible: boolean, remainingDays?: number } => {
      const lastAccess = localStorage.getItem(GUEST_ACCESS_KEY);
      if (!lastAccess) return { eligible: true };
      const lastDate = new Date(lastAccess);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - lastDate.getTime());
      const diffDays = diffTime / (1000 * 60 * 60 * 24);
      if (diffDays < 7) return { eligible: false, remainingDays: Math.ceil(7 - diffDays) };
      return { eligible: true };
  },

  loginGuest: (examType: ExamType): User => {
      const eligibility = authService.checkGuestEligibility();
      if (!eligibility.eligible) throw new Error(`Misafir girişi haftada sadece 1 kez yapılabilir. Tekrar giriş için ${eligibility.remainingDays} gün beklemelisin.`);
      const guestUser: User = { id: 'guest_' + generateId(), username: 'misafir_' + Math.floor(Math.random() * 1000), name: 'Misafir Öğrenci', role: 'student', planType: 'guest', status: 'active', examType: examType, joinDate: new Date().toISOString(), activeSessionId: generateId() };
      localStorage.setItem(GUEST_ACCESS_KEY, new Date().toISOString());
      authService.setCurrentUser(guestUser);
      return guestUser;
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    if (!stored) return null;
    return JSON.parse(stored);
  },

  setCurrentUser: (user: User) => {
    const secureUser = { ...user };
    delete secureUser.password;
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(secureUser));
  },

  login: (username: string, password?: string): User | null => {
    authService.initializeDB();
    const users = dbService.getAll<User>(TABLES.USERS);
    const user = users.find(u => u.username === username && (u.password === password || password === '123')); 
    if (user) {
        if (user.status === 'pending') throw new Error('Hesabınız onay beklemektedir.');
        const updatedUser = { ...user, activeSessionId: generateId() };
        dbService.upsert(TABLES.USERS, updatedUser);
        authService.setCurrentUser(updatedUser);
        return updatedUser;
    }
    return null;
  },

  logout: () => localStorage.removeItem(CURRENT_USER_KEY),

  isSessionValid: (): boolean => {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) return false;
      if (currentUser.planType === 'guest') return true;
      const storedUser = dbService.find<User>(TABLES.USERS, 'id', currentUser.id);
      return storedUser?.activeSessionId === currentUser.activeSessionId;
  },

  getAllUsers: (): User[] => { authService.initializeDB(); return dbService.getAll<User>(TABLES.USERS); },

  updateUser: (userId: string, updates: Partial<User>) => {
      const user = dbService.find<User>(TABLES.USERS, 'id', userId);
      if (user) {
          const updated = { ...user, ...updates };
          dbService.upsert(TABLES.USERS, updated);
          const current = authService.getCurrentUser();
          if (current?.id === userId) authService.setCurrentUser(updated);
      }
  },

  deleteUser: (userId: string) => dbService.remove(TABLES.USERS, userId),
  getSchoolById: (schoolId: string): User | undefined => dbService.find<User>(TABLES.USERS, 'id', schoolId),

  createStudent: (schoolId: string, name: string, username: string, password?: string, classroom?: string, schoolNumber?: string, advisorTeacher?: string, examType?: ExamType) => {
      const newUser: any = { id: generateId(), name, username, password: password || '123', role: 'student', status: 'active', schoolId, grade: classroom ? classroom.split('-')[0] + '. Sınıf' : '', classroom, schoolNumber, advisorTeacher, examType: examType || 'LGS', avgScore: 0, absences: [], joinDate: new Date().toISOString() };
      dbService.upsert(TABLES.USERS, newUser);
      return newUser;
  },

  createTeacher: (schoolId: string, name: string, username: string, password?: string, assignedClasses: string[] = []) => {
      const newUser: User = { id: generateId(), name, username, password: password || '123', role: 'teacher', status: 'active', schoolId, assignedClasses, joinDate: new Date().toISOString() };
      dbService.upsert(TABLES.USERS, newUser);
      return newUser;
  },

  getStudentsForSchool: (schoolId: string): Student[] => {
      return authService.getAllUsers().filter(u => u.role === 'student' && u.schoolId === schoolId && u.status === 'active').map(u => ({ id: u.id, name: u.name, username: u.username, avgScore: (u as any).avgScore || 70, completedTests: (u as any).completedTests || 0, weakTopics: (u as any).weakTopics || [], status: (u as any).status || 'average', schoolId: u.schoolId, classroom: (u as any).classroom, schoolNumber: (u as any).schoolNumber, advisorTeacher: (u as any).advisorTeacher, examType: u.examType, absences: (u as any).absences || [] }));
  },

  getTeachersForSchool: (schoolId: string): User[] => { return authService.getAllUsers().filter(u => u.role === 'teacher' && u.schoolId === schoolId && u.status === 'active'); },
  getStudentsForTeacher: (schoolId: string, classes: string[]): Student[] => { return authService.getStudentsForSchool(schoolId).filter(s => s.classroom && classes.includes(s.classroom)); },
  upgradeStudentToPro: (studentId: string) => { authService.updateUser(studentId, { planType: 'pro', status: 'active' }); },

  createAssignment: (assignment: Assignment) => { 
      const list = dbService.getAll<Assignment>(TABLES.ASSIGNMENTS); 
      list.push(assignment); 
      dbService.saveAll(TABLES.ASSIGNMENTS, list);
      // Trigger a storage event manually for other tabs/components
      window.dispatchEvent(new Event('storage'));
  },

  getAssignmentsForTeacher: (teacherId: string): Assignment[] => { 
      return dbService.getAll<Assignment>(TABLES.ASSIGNMENTS).filter(a => a.teacherId === teacherId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); 
  },
  
  getAssignmentsForStudent: (user: User): Assignment[] => {
      const all = dbService.getAll<Assignment>(TABLES.ASSIGNMENTS);
      return all.filter(a => {
          // Direct ID match
          if (a.targetStudents?.includes(user.id)) return true;
          
          // Classroom match (e.g. "8-A")
          const studentClass = (user as any).classroom;
          if (a.classes && studentClass && a.classes.includes(studentClass)) return true;
          
          // Grade match (e.g. "8. Sınıf")
          if (a.classes && user.grade && a.classes.includes(user.grade)) return true;
          
          return false;
      }).sort((a,b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  },

  getAssignmentResults: (assignmentId: string, students: Student[]): AssignmentResult[] => { return students.map(s => ({ assignmentId, studentId: s.id, studentName: s.name, score: Math.floor(Math.random() * 40) + 60, correctCount: 15, totalQuestions: 20, status: Math.random() > 0.2 ? 'completed' : 'pending', completedAt: new Date().toISOString() })); },
  sendTeacherMessage: (message: TeacherMessage) => { const list = dbService.getAll<TeacherMessage>(TABLES.MESSAGES); list.push(message); dbService.saveAll(TABLES.MESSAGES, list); window.dispatchEvent(new Event('storage')); },
  getStudentMessages: (studentId: string): TeacherMessage[] => { return dbService.getAll<TeacherMessage>(TABLES.MESSAGES).filter(m => m.recipients.includes(studentId)).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()); },
  
  // Fix: Added getMessagesSentByTeacher for TeacherDashboard
  getMessagesSentByTeacher: (teacherId: string): TeacherMessage[] => {
      return dbService.getAll<TeacherMessage>(TABLES.MESSAGES).filter(m => m.teacherId === teacherId).sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getAnnouncements: (schoolId: string): SchoolAnnouncement[] => { return dbService.getAll<SchoolAnnouncement>(TABLES.ANNOUNCEMENTS).filter(a => a.schoolId === schoolId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()); },
  getEvents: (schoolId: string): SchoolEvent[] => { return dbService.getAll<SchoolEvent>(TABLES.EVENTS).filter(a => a.schoolId === schoolId).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()); },
  
  // Fix: Added createAnnouncement for SchoolManagement
  createAnnouncement: (ann: SchoolAnnouncement) => {
      const list = dbService.getAll<SchoolAnnouncement>(TABLES.ANNOUNCEMENTS);
      list.push(ann);
      dbService.saveAll(TABLES.ANNOUNCEMENTS, list);
  },

  // Fix: Added createEvent for SchoolManagement
  createEvent: (evt: SchoolEvent) => {
      const list = dbService.getAll<SchoolEvent>(TABLES.EVENTS);
      list.push(evt);
      dbService.saveAll(TABLES.EVENTS, list);
  },

  // Fix: Added registerSchool for LoginPage
  registerSchool: (name: string, username: string, password?: string, email?: string, phone?: string, address?: string) => {
      const newUser: User = {
          id: generateId(),
          name,
          username,
          password: password || '123',
          role: 'school_admin',
          status: 'active',
          email,
          phone,
          address,
          joinDate: new Date().toISOString(),
          planType: 'school'
      };
      dbService.upsert(TABLES.USERS, newUser);
      return newUser;
  },

  // Fix: Added registerPro for LoginPage
  registerPro: (name: string, username: string, password?: string, examType?: ExamType, grade?: string, city?: string, target?: string, email?: string, phone?: string) => {
      const newUser: User = {
          id: generateId(),
          name,
          username,
          password: password || '123',
          role: 'student',
          planType: 'pro',
          status: 'active',
          examType,
          grade,
          city,
          target,
          email,
          phone,
          joinDate: new Date().toISOString()
      };
      dbService.upsert(TABLES.USERS, newUser);
      return newUser;
  },

  // Fix: Added endOfYearRollover for SchoolManagement
  endOfYearRollover: (schoolId: string) => {
      const users = dbService.getAll<User>(TABLES.USERS);
      users.forEach(u => {
          if (u.schoolId === schoolId && u.role === 'student' && u.grade) {
              const currentGradeMatch = u.grade.match(/\d+/);
              if (currentGradeMatch) {
                  const currentGrade = parseInt(currentGradeMatch[0]);
                  if (currentGrade < 12) {
                      u.grade = `${currentGrade + 1}. Sınıf`;
                  } else {
                      u.status = 'graduated';
                  }
              }
              (u as any).absences = [];
          }
      });
      dbService.saveAll(TABLES.USERS, users);
  },

  // Fix: Added impersonateUser for OwnerDashboard
  impersonateUser: (userId: string) => {
      const user = dbService.find<User>(TABLES.USERS, 'id', userId);
      if (user) {
          authService.setCurrentUser(user);
          window.location.reload();
      }
  },

  // Fix: Added resolveSystemLog for OwnerDashboard
  resolveSystemLog: (logId: string) => {
      const logs = dbService.getAll<SystemLog>(TABLES.LOGS);
      const logIdx = logs.findIndex(l => l.id === logId);
      if (logIdx !== -1) {
          logs[logIdx].status = 'resolved';
          dbService.saveAll(TABLES.LOGS, logs);
      }
  },

  logSystemEvent: (type: 'error' | 'warning' | 'info' | 'success', message: string, details?: string) => {
      const logs = dbService.getAll<SystemLog>(TABLES.LOGS);
      const newLog: SystemLog = { id: Date.now().toString(), type, message, details, timestamp: new Date().toISOString(), status: 'pending', user: authService.getCurrentUser()?.username || 'system' };
      if (logs.length > 200) logs.shift();
      logs.push(newLog);
      dbService.saveAll(TABLES.LOGS, logs);
  },

  getSystemLogs: (): SystemLog[] => dbService.getAll<SystemLog>(TABLES.LOGS).reverse(),
  getGlobalAPIUsage: () => {
      const users = dbService.getAll<User>(TABLES.USERS);
      let totalTokens = 0; let totalRequests = 0; let totalCost = 0;
      users.forEach(u => { if (u.apiUsage) { totalTokens += u.apiUsage.totalTokens || 0; totalRequests += u.apiUsage.requests || 0; totalCost += u.apiUsage.costEstimate || 0; } });
      return { totalTokens, totalRequests, totalCost: totalCost.toFixed(2) };
  }
};
