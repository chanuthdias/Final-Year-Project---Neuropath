
import { create } from 'zustand';
import { api } from './utils/api';
import { QUESTIONS as MOCK_QUESTIONS } from './data/questions';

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
  questions: [],
  fetchQuestions: async () => {
    set({ isLoading: true });
    try {
      const data = await api.getQuestions();
      set({ questions: data, isLoading: false });
    } catch (err) {
      console.warn("Failed to fetch questions from API, using local fallback.", err);
      // Fallback to local data if API fails (useful for dev/demo)
      set({ questions: MOCK_QUESTIONS, isLoading: false });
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
    // Use local mock if state questions are empty for some reason, though fetchQuestions should handle this
    const sourceQuestions = questions.length > 0 ? questions : MOCK_QUESTIONS;
    
    const totalQuestions = sourceQuestions.length || 20;
    const answeredCount = Object.keys(answers).length;
    
    let totalScoreRaw = 0;
    // Categories
    let adhdRaw = 0;
    let asdRaw = 0;
    let dyslexiaRaw = 0;

    // Calculate max potential scores (approximate for dynamic lists)
    const adhdCount = sourceQuestions.filter(q => q.category === 'ADHD').length || 1;
    const asdCount = sourceQuestions.filter(q => q.category === 'ASD').length || 1;
    const dyslexiaCount = sourceQuestions.filter(q => q.category === 'Dyslexia').length || 1;

    Object.entries(answers).forEach(([qIdStr, val]) => {
      const qId = parseInt(qIdStr);
      totalScoreRaw += val;
      
      // Find the question object to determine category safely
      const question = sourceQuestions.find(q => q.id === qId);
      
      if (question) {
        if (question.category === 'ADHD') adhdRaw += val;
        else if (question.category === 'ASD') asdRaw += val;
        else if (question.category === 'Dyslexia') dyslexiaRaw += val;
      }
    });

    const maxTotal = totalQuestions * 3; // Assuming max value per question is 3 (indices 0-3)
    
    return {
      total: calcPct(totalScoreRaw, maxTotal), 
      answersScore: calcPct(answeredCount, totalQuestions), 
      errorScore: 6, 
      adhd: calcPct(adhdRaw, adhdCount * 3),
      asd: calcPct(asdRaw, asdCount * 3),
      dyslexia: calcPct(dyslexiaRaw, dyslexiaCount * 3),
    };
  }
}));
