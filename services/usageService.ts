
import { User, PlanType } from '../types';
import { authService } from './authService';

// --- UPDATED BUSINESS LIMITS ---
const LIMITS = {
  guest: {
    chat: 1,        // Lifetime (demo)
    image: 1,
    quiz: 1,
    plan: 1,
    liveMinutes: 1
  },
  free: {
    chat: 5,        // Daily messages
    image: 1,       // Daily image analysis
    quiz: 0,        // No full exams
    plan: 0,        // No AI study plans
    liveMinutes: 0  // No Voice Assistant
  },
  starter: {
    chat: Infinity,
    image: 5,
    quiz: 1,
    plan: 1,
    liveMinutes: 0  
  },
  pro: {
    chat: Infinity,
    image: Infinity,
    quiz: 3,        // 3 exams/day
    plan: Infinity,
    liveMinutes: 30 // Updated from 15 mins to 30 mins
  },
  elite: {
    chat: Infinity,
    image: Infinity,
    quiz: Infinity,
    plan: Infinity,
    liveMinutes: 90 // Updated from Infinity to 90 mins (1.5 hours)
  },
  school: {
    chat: Infinity,
    image: Infinity,
    quiz: Infinity,
    plan: Infinity,
    liveMinutes: 5  
  }
};

interface DailyUsage {
  date: string;
  chat: number;
  image: number;
  quiz: number;
  plan: number;
  liveMinutes: number;
}

const USAGE_KEY = 'app_daily_usage_v2';

export const usageService = {
  
  getPlanLimits: (plan: PlanType = 'free') => {
    return LIMITS[plan] || LIMITS.free;
  },

  getCurrentUsage: (): DailyUsage => {
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(USAGE_KEY);
    const currentUser = authService.getCurrentUser();
    
    let usage: DailyUsage = stored ? JSON.parse(stored) : { 
        date: today, chat: 0, image: 0, quiz: 0, plan: 0, liveMinutes: 0 
    };

    // Guests DON'T reset daily. Their limit is 1-time total per session/week.
    if (currentUser?.planType !== 'guest' && usage.date !== today) {
      usage = { date: today, chat: 0, image: 0, quiz: 0, plan: 0, liveMinutes: 0 };
      localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
    }
    
    return usage;
  },

  checkLimit: (feature: keyof typeof LIMITS.free): boolean => {
    const user = authService.getCurrentUser();
    if (!user) return false;

    if (user.role === 'owner' || user.role === 'school_admin') return true;

    const plan = user.planType || 'free';
    const usage = usageService.getCurrentUsage();
    const limit = LIMITS[plan][feature];

    if (limit === Infinity) return true;
    return usage[feature] < limit;
  },

  incrementUsage: (feature: keyof DailyUsage, amount: number = 1) => {
    const usage = usageService.getCurrentUsage();
    if (feature !== 'date') {
        usage[feature] += amount;
        localStorage.setItem(USAGE_KEY, JSON.stringify(usage));
    }
  },

  getRemaining: (feature: keyof typeof LIMITS.free): number => {
    const user = authService.getCurrentUser();
    if (!user) return 0;
    
    const plan = user.planType || 'free';
    const limit = LIMITS[plan][feature];
    if (limit === Infinity) return 999;

    const usage = usageService.getCurrentUsage();
    return Math.max(0, limit - usage[feature]);
  },

  isPremium: (user: User): boolean => {
    return user.planType !== 'free' && user.planType !== 'guest';
  }
};
