
import { create } from 'zustand';
import { api } from './utils/api';

type Screen = 'login' | 'signup' | 'welcome' | 'quiz' | 'results' | 'dashboard' | 'learning-path' | 'progress' | 'insights' | 'my-lessons' | 'settings';

export type Category = 'ADHD' | 'ASD' | 'Dyslexia' | 'General';

interface Question {
  id: number;
  text: string;
  category: Category;
  options: string[];
}

interface AppState {
  currentScreen: Screen;
  setScreen: (screen: Screen) => void;
  
  // Accessibility State
  isTTSEnabled: boolean;
  toggleTTS: () => void;
  
  // Auth State
  user: { name: string; email: string } | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;

  // Logout Modal State
  isLogoutModalOpen: boolean;
  openLogoutModal: () => void;
  closeLogoutModal: () => void;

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
  };
}

// Helper to calculate score percentage
const calcPct = (current: number, max: number) => {
  if (max === 0) return 0;
  return Math.round((current / max) * 100);
};

export const useStore = create<AppState>((set, get) => ({
  currentScreen: 'login',
  setScreen: (screen) => set({ currentScreen: screen }),
  
  isTTSEnabled: false,
  toggleTTS: () => set((state) => {
    if (state.isTTSEnabled) {
      window.speechSynthesis.cancel();
    }
    return { isTTSEnabled: !state.isTTSEnabled };
  }),

  user: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.login(email, password);
      set({ 
        user: data.user, 
        currentScreen: 'dashboard', 
        isLoading: false 
      });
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
        isLoading: false 
      });
    } catch (err: any) {
      console.error("Signup Error:", err);
      set({ error: err.message || 'Signup failed', isLoading: false });
    }
  },

  logout: () => set({
    user: null,
    currentScreen: 'login',
    answers: {},
    currentQuestionIndex: 0,
    error: null,
    isLogoutModalOpen: false,
    questions: [] // Clear questions on logout if desired, or keep them cached
  }),

  // Logout Modal
  isLogoutModalOpen: false,
  openLogoutModal: () => set({ isLogoutModalOpen: true }),
  closeLogoutModal: () => set({ isLogoutModalOpen: false }),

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
    // Default to a safe score object if no questions loaded
    if (totalQuestions === 0) {
      return { total: 0, answersScore: 0, errorScore: 0, adhd: 0, asd: 0, dyslexia: 0 };
    }

    const answeredCount = Object.keys(answers).length;
    
    let totalScoreRaw = 0;
    // Categories
    let adhdRaw = 0;
    let asdRaw = 0;
    let dyslexiaRaw = 0;

    // Calculate max potential scores
    // Note: If filter returns 0 items, we default to 1 to avoid division by zero in calcPct call, 
    // although calcPct now handles max=0.
    const adhdCount = sourceQuestions.filter(q => q.category === 'ADHD').length;
    const asdCount = sourceQuestions.filter(q => q.category === 'ASD').length;
    const dyslexiaCount = sourceQuestions.filter(q => q.category === 'Dyslexia').length;

    Object.entries(answers).forEach(([qIdStr, val]) => {
      const qId = parseInt(qIdStr);
      totalScoreRaw += val;
      
      const question = sourceQuestions.find(q => q.id === qId);
      
      if (question) {
        if (question.category === 'ADHD') adhdRaw += val;
        else if (question.category === 'ASD') asdRaw += val;
        else if (question.category === 'Dyslexia') dyslexiaRaw += val;
      }
    });

    const maxTotal = totalQuestions * 3; 
    
    return {
      total: calcPct(totalScoreRaw, maxTotal), 
      answersScore: calcPct(answeredCount, totalQuestions), 
      errorScore: 6, // Static logic for now as per original
      adhd: calcPct(adhdRaw, adhdCount * 3),
      asd: calcPct(asdRaw, asdCount * 3),
      dyslexia: calcPct(dyslexiaRaw, dyslexiaCount * 3),
    };
  }
}));
