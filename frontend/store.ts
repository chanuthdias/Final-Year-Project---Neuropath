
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
const calcPct = (current: number, max: number) => Math.round((current / max) * 100);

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
      // Try to call the real backend
      const data = await api.login(email, password);
      set({ 
        user: data.user, 
        currentScreen: 'dashboard', // Direct to dashboard for existing users
        isLoading: false 
      });
    } catch (err: any) {
      console.error("Login Error:", err);
      // FOR DEMO PURPOSES ONLY: 
      // If the backend is unreachable (e.g. Failed to fetch), we simulate success 
      // so the UI review doesn't break for you right now. 
      // In a real app, you would simply set the error.
      if (err.message === 'Failed to fetch' || err.name === 'TypeError') {
        console.warn("Backend not detected. Using mock login for demo.");
        set({ 
          user: { name: 'User', email }, 
          currentScreen: 'dashboard', // Direct to dashboard for existing users
          isLoading: false 
        });
      } else {
        set({ error: err.message, isLoading: false });
      }
    }
  },

  signup: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.signup(name, email, password);
      set({ 
        user: data.user, 
        currentScreen: 'welcome', // New users go to Welcome -> Quiz
        isLoading: false 
      });
    } catch (err: any) {
      console.error("Signup Error:", err);
      // Fallback for demo if backend missing
      if (err.message === 'Failed to fetch' || err.name === 'TypeError') {
        console.warn("Backend not detected. Using mock signup for demo.");
        set({ 
          user: { name, email }, 
          currentScreen: 'welcome', // New users go to Welcome -> Quiz
          isLoading: false 
        });
      } else {
        set({ error: err.message, isLoading: false });
      }
    }
  },

  logout: () => set({
    user: null,
    currentScreen: 'login',
    answers: {},
    currentQuestionIndex: 0,
    error: null,
    isLogoutModalOpen: false
  }),

  // Logout Modal
  isLogoutModalOpen: false,
  openLogoutModal: () => set({ isLogoutModalOpen: true }),
  closeLogoutModal: () => set({ isLogoutModalOpen: false }),

  // Quiz Logic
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
    const { answers } = get();
    
    const totalQuestions = 20;
    const answeredCount = Object.keys(answers).length;
    
    let totalScoreRaw = 0;
    // Categories
    let adhdRaw = 0;
    let asdRaw = 0;
    let dyslexiaRaw = 0;

    Object.entries(answers).forEach(([qIdStr, val]) => {
      const qId = parseInt(qIdStr);
      totalScoreRaw += val;
      
      if (qId % 3 === 0) adhdRaw += val;
      else if (qId % 3 === 1) asdRaw += val;
      else dyslexiaRaw += val;
    });

    const maxTotal = totalQuestions * 3;
    
    return {
      total: calcPct(totalScoreRaw, maxTotal), 
      answersScore: calcPct(answeredCount, totalQuestions), 
      errorScore: 6, 
      adhd: calcPct(adhdRaw, (totalQuestions/3) * 3),
      asd: calcPct(asdRaw, (totalQuestions/3) * 3),
      dyslexia: calcPct(dyslexiaRaw, (totalQuestions/3) * 3),
    };
  }
}));
