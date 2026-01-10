
import { create } from 'zustand';
import { api } from './utils/api';

type Screen = 'login' | 'signup' | 'welcome' | 'quiz' | 'results' | 'dashboard' | 'learning-path' | 'progress' | 'insights' | 'my-lessons' | 'settings';

export type Category = 'ADHD' | 'ASD' | 'Dyslexia' | 'Dyspraxia' | 'Dyscalculia' | 'General';

interface Question {
  id: number;
  text: string;
  category: Category;
  options: string[];
}

export interface DashboardStats {
  overallProgress: number;
  completedTasks: number;
  studyTimeHours: number;
  studyTimeMinutes: number;
  focusScore: number;
  activeModules: number;
  learningStreak: number;
  avgFocusTime: number;
}

export interface ActiveCourse {
  id: string;
  title: string;
  progress: number;
  thumbnail: string;
  channelTitle: string;
  totalModules: number;
  completedModules: number;
  startedAt: string;
}

// --- Theme Definitions ---
export interface Theme {
  name: string;
  mainBg: string;
  sidebarBg: string;
  cardBg: string;
  primaryText: string;
  secondaryText: string;
  highlight: string;
  icon: string;
  progressBar: string;
  progressTrack: string;
}

const THEMES: Record<string, Theme> = {
  ADHD: {
    name: 'ADHD',
    mainBg: '#F9FAFB',
    sidebarBg: '#EEF2FF',
    cardBg: '#FFFFFF',
    primaryText: '#111827',
    secondaryText: '#4B5563',
    highlight: '#2563EB',
    icon: '#2563EB',
    progressBar: '#22C55E',
    progressTrack: '#D1D5DB'
  },
  ASD: {
    name: 'ASD',
    mainBg: '#F7FAF9',
    sidebarBg: '#E6F4F1',
    cardBg: '#FFFFFF',
    primaryText: '#0F172A',
    secondaryText: '#475569',
    highlight: '#0D9488',
    icon: '#0D9488',
    progressBar: '#14B8A6',
    progressTrack: '#D1D5DB'
  },
  Dyslexia: {
    name: 'Dyslexia',
    mainBg: '#FDFCF7',
    sidebarBg: '#F3EAD7',
    cardBg: '#FFFDF8',
    primaryText: '#2B2B2B',
    secondaryText: '#5B5B5B',
    highlight: '#8B5E34',
    icon: '#8B5E34',
    progressBar: '#C0841D',
    progressTrack: '#D1D5DB'
  },
  Dyspraxia: {
    name: 'Dyspraxia',
    mainBg: '#F8FAFC',
    sidebarBg: '#E0F2FE',
    cardBg: '#FFFFFF',
    primaryText: '#0F172A',
    secondaryText: '#475569',
    highlight: '#0284C7',
    icon: '#0284C7',
    progressBar: '#38BDF8',
    progressTrack: '#D1D5DB'
  },
  Dyscalculia: {
    name: 'Dyscalculia',
    mainBg: '#FAF7FC',
    sidebarBg: '#F3E8FF',
    cardBg: '#FFFFFF',
    primaryText: '#1F1235',
    secondaryText: '#5B4B8A',
    highlight: '#7C3AED',
    icon: '#7C3AED',
    progressBar: '#A855F7',
    progressTrack: '#D1D5DB'
  },
  General: {
    name: 'General',
    mainBg: '#F9FAFB',
    sidebarBg: '#EEF2FF',
    cardBg: '#FFFFFF',
    primaryText: '#111827',
    secondaryText: '#4B5563',
    highlight: '#2563EB',
    icon: '#2563EB',
    progressBar: '#22C55E',
    progressTrack: '#D1D5DB'
  }
};

// --- Score Map ---
const SCORE_MAP: Record<string, number> = {
  "Never": 0,
  "No, never": 0,
  "Not at all": 0,
  "No": 0,

  "Rarely": 25,
  "Occasionally": 25,
  "A little": 25,
  "Slightly": 25,

  "Sometimes": 50,

  "Often": 75,
  "Frequently": 75,
  "Very much": 75,
  "Yes, quite a bit": 75,

  "Always": 100,
  "Extremely": 100,
  "Intensely": 100
};

export interface AccessibilitySettings {
  profile: 'seizure' | 'vision' | 'adhd' | 'cognitive' | 'keyboard' | 'blind' | null;
  contentScaling: number; // percentage 100 is default
  readableFont: boolean;
  highlightTitles: boolean;
  highlightLinks: boolean;
  textMagnifier: boolean;
  fontSize: number; // percentage increment
  lineHeight: number; // percentage increment
  letterSpacing: number; // percentage increment
  align: 'left' | 'center' | 'right' | null;
  contrast: 'dark' | 'light' | 'high-contrast' | null;
  saturation: 'high' | 'low' | 'monochrome' | null;
  invertColors: boolean;
  muteSounds: boolean;
  hideImages: boolean;
  readingGuide: boolean;
  stopAnimations: boolean;
  readingMask: boolean;
  highlightHover: boolean;
  bigCursor: boolean;
}

interface AppState {
  currentScreen: Screen;
  setScreen: (screen: Screen) => void;

  // Theme State
  theme: Theme;
  determineTheme: () => void;
  saveNeuroType: (type: string) => Promise<void>;

  // Accessibility State
  isTTSEnabled: boolean;
  toggleTTS: () => void;
  accessibilitySettings: AccessibilitySettings;
  updateAccessibilitySetting: (settings: Partial<AccessibilitySettings>) => void;
  resetAccessibilitySettings: () => void;

  // Auth State
  user: { name: string; email: string; neuroType?: string } | null;
  googleAccessToken: string | null; // Storing the token for YouTube
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: (accessToken: string) => Promise<void>; // New action
  logout: () => void;

  // Logout Modal State
  isLogoutModalOpen: boolean;
  openLogoutModal: () => void;
  closeLogoutModal: () => void;

  // Chat Widget State
  isChatWidgetOpen: boolean;
  toggleChatWidget: () => void;

  // Dashboard Stats
  dashboardStats: DashboardStats;
  fetchDashboardStats: () => Promise<void>;

  // Course & Learning Path State
  selectedSubjects: string[];
  extraLearningComments: string;
  updateLearningPreferences: (subjects: string[], comments: string) => void;

  activeCourse: ActiveCourse | null; // The one currently being watched/resumed
  startedCourses: ActiveCourse[]; // List of all started courses

  startCourse: (course: ActiveCourse) => void; // Starts and Sets Active
  addToPath: (course: ActiveCourse) => void; // Adds to list WITHOUT setting active
  resumeCourse: (courseId: string) => void; // Finds in history and sets as active

  navigatedFromResume: boolean; // Flag to track if we should auto-play on MyLessons load
  acknowledgeResumeNavigation: () => void; // Resets the flag

  lessonSearchQuery: string;
  setLessonSearchQuery: (query: string) => void;

  // Quiz State
  questions: Question[];
  fetchQuestions: () => Promise<void>;
  currentQuestionIndex: number;
  answers: Record<number, number>; // questionId -> optionIndex
  setAnswer: (questionId: number, optionIndex: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  resetQuiz: () => void;

  // Computed Scores
  getScores: () => {
    total: number;
    answersScore: number;
    errorScore: number;
    adhd: number;
    asd: number;
    dyslexia: number;
    dyspraxia: number;
    dyscalculia: number;
  };
}

const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  profile: null,
  contentScaling: 100,
  readableFont: false,
  highlightTitles: false,
  highlightLinks: false,
  textMagnifier: false,
  fontSize: 100,
  lineHeight: 100,
  letterSpacing: 100,
  align: null,
  contrast: null,
  saturation: null,
  invertColors: false,
  muteSounds: false,
  hideImages: false,
  readingGuide: false,
  stopAnimations: false,
  readingMask: false,
  highlightHover: false,
  bigCursor: false,
};

export const useStore = create<AppState>((set, get) => ({
  currentScreen: 'login',
  setScreen: (screen) => set({ currentScreen: screen, navigatedFromResume: false }), // Reset flag on manual nav

  // Default to ADHD theme initially
  theme: THEMES.ADHD,

  determineTheme: () => {
    const scores = get().getScores();

    const categories = [
      { id: 'ADHD', score: scores.adhd },
      { id: 'ASD', score: scores.asd },
      { id: 'Dyslexia', score: scores.dyslexia },
      { id: 'Dyspraxia', score: scores.dyspraxia },
      { id: 'Dyscalculia', score: scores.dyscalculia },
    ];

    // Find highest score
    const max = categories.reduce((prev, current) => (prev.score > current.score) ? prev : current);

    let selectedTheme = THEMES.ADHD; // Default Fallback

    if (max.score > 0 && THEMES[max.id]) {
      selectedTheme = THEMES[max.id];
      // Save result to backend
      get().saveNeuroType(max.id);
    } else {
      // Fallback default save if nothing significant
      get().saveNeuroType('General');
    }

    set({ theme: selectedTheme });
  },

  saveNeuroType: async (neuroType: string) => {
    const user = get().user;
    if (user) {
      try {
        await api.updateNeuroType(user.email, neuroType);
        // Update local user state
        set({ user: { ...user, neuroType } });
      } catch (err) {
        console.error("Failed to save neuroType preference", err);
      }
    }
  },

  isTTSEnabled: false,
  toggleTTS: () => set((state) => {
    if (state.isTTSEnabled) {
      window.speechSynthesis.cancel();
    }
    return { isTTSEnabled: !state.isTTSEnabled };
  }),

  // Accessibility Store
  accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS,
  updateAccessibilitySetting: (newSettings) => set((state) => ({
    accessibilitySettings: { ...state.accessibilitySettings, ...newSettings }
  })),
  resetAccessibilitySettings: () => set({ accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS }),

  user: null,
  googleAccessToken: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.login(email, password);

      // Determine theme from saved user preference
      let storedTheme = THEMES.ADHD;
      if (data.user.neuroType && THEMES[data.user.neuroType]) {
        storedTheme = THEMES[data.user.neuroType];
      } else if (data.user.neuroType === 'General') {
        storedTheme = THEMES.General;
      }

      set({
        user: data.user,
        currentScreen: 'dashboard',
        isLoading: false,
        theme: storedTheme
      });
      get().fetchDashboardStats();

    } catch (err: any) {
      console.error("Login Error:", err);
      set({ error: err.message || 'Login failed', isLoading: false });
    }
  },

  signup: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.signup(name, email, password);
      set({
        user: data.user,
        currentScreen: 'welcome',
        isLoading: false,
        theme: THEMES.General // Default for new user
      });
    } catch (err: any) {
      console.error("Signup Error:", err);
      set({ error: err.message || 'Signup failed', isLoading: false });
    }
  },

  loginWithGoogle: async (accessToken: string) => {
    set({ isLoading: true, error: null });
    try {
      // 1. Fetch user info from Google
      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (!userInfoResponse.ok) throw new Error("Failed to fetch Google User Info");

      const googleUser = await userInfoResponse.json();

      const appUser = {
        name: googleUser.name,
        email: googleUser.email,
        neuroType: 'General'
      };

      set({
        user: appUser,
        googleAccessToken: accessToken,
        currentScreen: 'dashboard',
        isLoading: false,
        theme: THEMES.General
      });
      get().fetchDashboardStats();

    } catch (err: any) {
      console.error("Google Login Error:", err);
      set({ error: "Google Login failed. Please try again.", isLoading: false });
    }
  },

  logout: () => set({
    user: null,
    googleAccessToken: null,
    currentScreen: 'login',
    answers: {},
    currentQuestionIndex: 0,
    error: null,
    isLogoutModalOpen: false,
    questions: [],
    theme: THEMES.ADHD,
    activeCourse: null,
    startedCourses: [],
    selectedSubjects: [],
    extraLearningComments: '',
    accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS
  }),

  // Logout Modal
  isLogoutModalOpen: false,
  openLogoutModal: () => set({ isLogoutModalOpen: true }),
  closeLogoutModal: () => set({ isLogoutModalOpen: false }),

  // Chat Widget
  isChatWidgetOpen: false,
  toggleChatWidget: () => set((state) => ({ isChatWidgetOpen: !state.isChatWidgetOpen })),

  // Dashboard Stats
  dashboardStats: {
    overallProgress: 0,
    completedTasks: 0,
    studyTimeHours: 0,
    studyTimeMinutes: 0,
    focusScore: 0,
    activeModules: 0,
    learningStreak: 0,
    avgFocusTime: 0
  },
  fetchDashboardStats: async () => {
    const user = get().user;
    if (!user) return;
    try {
      const stats = await api.getDashboardStats(user.email);
      set({ dashboardStats: stats });
    } catch (err) {
      console.error("Failed to fetch dashboard stats", err);
    }
  },

  // Course & Learning Path State
  activeCourse: null,
  startedCourses: [],
  selectedSubjects: [],
  extraLearningComments: '',
  lessonSearchQuery: '',
  navigatedFromResume: false,

  acknowledgeResumeNavigation: () => set({ navigatedFromResume: false }),

  setLessonSearchQuery: (query) => set({ lessonSearchQuery: query }),

  updateLearningPreferences: (subjects, comments) => set({
    selectedSubjects: subjects,
    extraLearningComments: comments
  }),

  // Adds to list AND sets active
  startCourse: (course) => set((state) => {
    const exists = state.startedCourses.find(c => c.id === course.id);
    let newStartedCourses = state.startedCourses;

    if (!exists) {
      newStartedCourses = [course, ...state.startedCourses];
    } else {
      newStartedCourses = [course, ...state.startedCourses.filter(c => c.id !== course.id)];
    }

    return {
      activeCourse: course,
      startedCourses: newStartedCourses,
      dashboardStats: {
        ...state.dashboardStats,
        activeModules: !exists ? state.dashboardStats.activeModules + 1 : state.dashboardStats.activeModules
      }
    };
  }),

  // Adds to list ONLY (No active set, no screen change)
  addToPath: (course) => set((state) => {
    const exists = state.startedCourses.find(c => c.id === course.id);
    let newStartedCourses = state.startedCourses;

    if (!exists) {
      newStartedCourses = [course, ...state.startedCourses];
    } else {
      // If exists, move to top
      newStartedCourses = [course, ...state.startedCourses.filter(c => c.id !== course.id)];
    }

    return {
      startedCourses: newStartedCourses,
      dashboardStats: {
        ...state.dashboardStats,
        activeModules: !exists ? state.dashboardStats.activeModules + 1 : state.dashboardStats.activeModules
      }
    };
  }),

  resumeCourse: (courseId) => set((state) => {
    const course = state.startedCourses.find(c => c.id === courseId);
    if (course) {
      return {
        activeCourse: course,
        currentScreen: 'my-lessons',
        navigatedFromResume: true
      };
    }
    return {};
  }),

  // Quiz Logic
  questions: [],
  fetchQuestions: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getQuestions();
      set({ questions: data, isLoading: false });
    } catch (err: any) {
      console.error("Failed to fetch questions:", err);
      set({ error: "Failed to load questions. Please check your connection.", isLoading: false });
    }
  },

  currentQuestionIndex: 0,
  answers: {},
  setAnswer: (qId, oIdx) => set((state) => ({
    answers: { ...state.answers, [qId]: oIdx }
  })),
  nextQuestion: () => set((state) => ({
    currentQuestionIndex: state.currentQuestionIndex + 1
  })),
  prevQuestion: () => set((state) => ({
    currentQuestionIndex: Math.max(0, state.currentQuestionIndex - 1)
  })),
  resetQuiz: () => set({ currentQuestionIndex: 0, answers: {} }),

  getScores: () => {
    const { answers, questions } = get();
    const sourceQuestions = questions;

    const totalQuestions = sourceQuestions.length;
    if (totalQuestions === 0) {
      return { total: 0, answersScore: 0, errorScore: 0, adhd: 0, asd: 0, dyslexia: 0, dyspraxia: 0, dyscalculia: 0 };
    }

    const answeredCount = Object.keys(answers).length;

    // Accumulators for scores
    let totalScoreRaw = 0;

    let adhdRaw = 0;
    let asdRaw = 0;
    let dyslexiaRaw = 0;
    let dyspraxiaRaw = 0;
    let dyscalculiaRaw = 0;

    // Counts for max score calculation (denominator)
    const adhdCount = sourceQuestions.filter(q => q.category === 'ADHD').length;
    const asdCount = sourceQuestions.filter(q => q.category === 'ASD').length;
    const dyslexiaCount = sourceQuestions.filter(q => q.category === 'Dyslexia').length;
    const dyspraxiaCount = sourceQuestions.filter(q => q.category === 'Dyspraxia').length;
    const dyscalculiaCount = sourceQuestions.filter(q => q.category === 'Dyscalculia').length;

    Object.entries(answers).forEach(([qIdStr, optionIdx]) => {
      const qId = parseInt(qIdStr);
      const question = sourceQuestions.find(q => q.id === qId);

      if (question) {
        // Fix: Explicitly cast optionIdx to number
        const idx = optionIdx as number;
        const optionText = question.options[idx];
        // Lookup score from map, default to 0 if not found
        const score = SCORE_MAP[optionText] ?? 0;

        totalScoreRaw += score;

        if (question.category === 'ADHD') adhdRaw += score;
        else if (question.category === 'ASD') asdRaw += score;
        else if (question.category === 'Dyslexia') dyslexiaRaw += score;
        else if (question.category === 'Dyspraxia') dyspraxiaRaw += score;
        else if (question.category === 'Dyscalculia') dyscalculiaRaw += score;
      }
    });

    const calculatePercentage = (sum: number, count: number) => {
      if (count === 0) return 0;
      return Math.round(sum / count);
    };

    return {
      total: calculatePercentage(totalScoreRaw, totalQuestions),
      answersScore: Math.round((answeredCount / totalQuestions) * 100),
      errorScore: 6,
      adhd: calculatePercentage(adhdRaw, adhdCount),
      asd: calculatePercentage(asdRaw, asdCount),
      dyslexia: calculatePercentage(dyslexiaRaw, dyslexiaCount),
      dyspraxia: calculatePercentage(dyspraxiaRaw, dyspraxiaCount),
      dyscalculia: calculatePercentage(dyscalculiaRaw, dyscalculiaCount),
    };
  }
}));
