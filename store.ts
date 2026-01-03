import { create } from 'zustand';

type Screen = 'login' | 'signup' | 'welcome' | 'quiz' | 'results';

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
    user: { name: 'User', email }, 
    currentScreen: 'welcome' 
  }),
  signup: (name, email) => set({ 
    user: { name, email }, 
    currentScreen: 'welcome' 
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
    // This is a simplified scoring model for demonstration.
    
    // Import questions dynamically or assume structure. 
    // In a real app, pass questions to this calculation.
    // For now, we assume max score per question is 3.
    
    // Categorization logic is handled in the UI mapping, 
    // here we just return raw mock calculations based on answer density
    const totalQuestions = 20;
    const answeredCount = Object.keys(answers).length;
    
    let totalScoreRaw = 0;
    // Categories
    let adhdRaw = 0;
    let asdRaw = 0;
    let dyslexiaRaw = 0;

    // Hardcoded simple mapping for demo based on index modulo
    // 0,1,2 = ADHD, 3,4,5 = ASD, 6,7,8 = Dyslexia...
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
      errorScore: Math.round(Math.random() * 10), // Mock "Inconsistency" score
      adhd: calcPct(adhdRaw, (totalQuestions/3) * 3),
      asd: calcPct(asdRaw, (totalQuestions/3) * 3),
      dyslexia: calcPct(dyslexiaRaw, (totalQuestions/3) * 3),
    };
  }
}));