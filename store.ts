import { create } from 'zustand';

type Screen = 'login' | 'signup' | 'welcome';

interface AppState {
  currentScreen: Screen;
  setScreen: (screen: Screen) => void;
  
  // Accessibility State
  isTTSEnabled: boolean;
  toggleTTS: () => void;
  
  // Mock Auth State
  user: { name: string; email: string } | null;
  login: (email: string) => void;
  signup: (name: string, email: string) => void;
}

export const useStore = create<AppState>((set) => ({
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
}));