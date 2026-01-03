import { create } from 'zustand';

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
  login: (email: string) => void;
  signup: (name: string, email: string) => void;
  logout: () => void;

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
  login: (email) => set({ 
    user: { name: 'Chanuth', email }, // Mocking name based on design requirements
    currentScreen: 'welcome' 
  }),
  signup: (name, email) => set({ 
    user: { name, email }, 
    currentScreen: 'welcome' 
  }),
  logout: () => set({
    user: null,
    currentScreen: 'login',
    answers: {},
    currentQuestionIndex: 0
  }),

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
    // Logic: Option 0 = 0pts, Option 1 = 1pt, Option 2 = 2pts, Option 3 = 3pts
    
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
      total: calcPct(totalScoreRaw, maxTotal), // Overall Neurodiversity likelihood
      answersScore: calcPct(answeredCount, totalQuestions), // Completion
      errorScore: 6, // Hardcoded to match design image for demo
      adhd: calcPct(adhdRaw, (totalQuestions/3) * 3),
      asd: calcPct(asdRaw, (totalQuestions/3) * 3),
      dyslexia: calcPct(dyslexiaRaw, (totalQuestions/3) * 3),
    };
  }
}));