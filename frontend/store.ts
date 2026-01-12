
import { create } from 'zustand';
import { api } from './utils/api';

type Screen = 'login' | 'signup' | 'welcome' | 'quiz' | 'results' | 'dashboard' | 'learning-path' | 'progress' | 'insights' | 'my-lessons' | 'saved-lessons' | 'settings' | 'about' | 'community' | 'summary';

export type Category = 'ADHD' | 'ASD' | 'Dyslexia' | 'Dyspraxia' | 'Dyscalculia' | 'General';

interface Question {
  id: number;
  text: string;
  category: Category;
  options: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name
  unlockedAt?: string;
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
  dailyGoalTarget: number;
  dailyGoalCurrent: number;
  // New Focus Goal Fields
  focusGoalMinutes: number;
  focusTimeToday: number;
  favoriteTopics: string[]; // For Export
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
  publishTime: string;
  duration?: string; // ISO 8601 or formatted string
  isCompleted?: boolean;

  // New Fields
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  institution?: string;
  year?: string;
}

export interface ActiveCourse extends Lesson {
  progress: number;
  totalModules: number;
  completedModules: number;
  startedAt: string;
}

export interface Playlist {
  id: string;
  name: string;
  videoIds: string[];
}

export interface PathVector {
  audio: number;       // 0-1: Preference for audio/TTS (Dyslexia)
  pacing: number;      // 0-1: 1 = Fast/Short (ADHD), 0 = Deep/Slow (ASD)
  nav_aids: number;    // 0-1: Need for clear navigation/large targets (Dyspraxia)
  math_support: number;// 0-1: Need for visual math aids (Dyscalculia)
  sensory_load: number;// 0-1: Tolerance for sensory input. Low = Calm Mode (ASD)
}

export interface FairnessLog {
  id: string;
  timestamp: string;
  oldVector: PathVector;
  newVector: PathVector;
  reason: string;
  disparityScore: number;
  action: 'tweak' | 'audit' | 'initial';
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
  "Never": 0, "No, never": 0, "Not at all": 0, "No": 0,
  "Rarely": 25, "Occasionally": 25, "A little": 25, "Slightly": 25,
  "Sometimes": 50,
  "Often": 75, "Frequently": 75, "Very much": 75, "Yes, quite a bit": 75,
  "Always": 100, "Extremely": 100, "Intensely": 100
};

export interface AccessibilitySettings {
  profile: 'ASD' | 'ADHD' | 'Dyslexia' | 'Dyspraxia' | 'Dyscalculia' | 'General' | null;
  contentScaling: number;
  bigTextMode: boolean;
  readableFont: boolean;
  highlightTitles: boolean;
  highlightLinks: boolean;
  textMagnifier: boolean;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  align: 'left' | 'center' | 'right' | null;
  contrast: 'dark' | 'light' | 'high-contrast' | null;
  saturation: 'high' | 'low' | 'monochrome' | null;
  invertColors: boolean;
  muteSounds: boolean;
  hideImages: boolean;
  readingGuide: boolean;
  stopAnimations: boolean;
  highlightHover: boolean;
  bigCursor: boolean;

  // New Safety & Sensory Features
  sensoryIntensity: number;
  noSurpriseMode: boolean;
  brightness: number;
  appVolume: number;
  isQuietMode: boolean;
  animationSpeed: number;

  // Voice Control
  voiceControlEnabled: boolean;
}

export interface SensoryPreset {
  id: string;
  name: string;
  settings: Partial<AccessibilitySettings>;
}

interface Notification {
  message: string;
  type: 'success' | 'error' | 'info';
  id: number;
}

interface AppState {
  currentScreen: Screen;
  setScreen: (screen: Screen) => void;

  theme: Theme;
  pathVector: PathVector;
  setMode: (modeName: string) => void;
  initializePreferences: () => void;
  determineTheme: () => void;
  saveNeuroType: (type: string) => Promise<void>;

  mood: string | null;
  setMood: (mood: string) => void;
  isOverloaded: boolean;
  setOverloaded: (status: boolean) => void;
  showConfetti: boolean;
  triggerConfetti: () => void;
  toggleQuietMode: () => void;

  struggleDetected: boolean;
  struggleType: 'frustration' | 'stuck' | null;
  setStruggleDetected: (status: boolean, type?: 'frustration' | 'stuck') => void;

  // Crisis Detection
  isCrisisModalOpen: boolean;
  setCrisisModalOpen: (isOpen: boolean) => void;

  // Onboarding Tour
  hasSeenTour: boolean;
  completeTour: () => void;

  // Weekly Insight
  isInsightModalOpen: boolean;
  toggleInsightModal: () => void;

  overloadHistory: number[];
  logOverloadEvent: (sessionMinutes: number) => void;

  presets: SensoryPreset[];
  savePreset: (name: string) => void;
  applyPreset: (id: string) => void;
  deletePreset: (id: string) => void;

  sessionLogs: number[];
  optimalStudyTime: string;
  logStudySession: () => void;

  difficultyLevel: number;
  adaptDifficulty: (performance: 'pass' | 'fail' | 'struggle') => void;

  videoSkipCount: number;
  lastVideoSelectTime: number;
  trackVideoSelection: () => void;

  videosSinceLastQuiz: number;
  isPopQuizOpen: boolean;
  closePopQuiz: () => void;

  notification: Notification | null;
  showNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
  clearNotification: () => void;

  isOffline: boolean;
  setOffline: (status: boolean) => void;
  pwaPrompt: any;
  setPwaPrompt: (event: any) => void;

  isFocusTimerRunning: boolean;
  focusTimeRemaining: number;
  initialFocusTime: number;
  startFocusTimer: (minutes: number) => void;
  stopFocusTimer: () => void;
  tickFocusTimer: () => void;

  isTTSEnabled: boolean;
  toggleTTS: () => void;
  accessibilitySettings: AccessibilitySettings;
  updateAccessibilitySetting: (settings: Partial<AccessibilitySettings>) => void;
  resetAccessibilitySettings: () => void;
  lastSpokenPhrase: string;
  setLastSpokenPhrase: (text: string) => void;

  // Voice State
  isDictating: boolean;
  setIsDictating: (status: boolean) => void;

  // Event Triggers
  lastCompletionEvent: number; // Timestamp of last lesson completion

  // Fairness & Audit
  disparityScore: number; // Lower is better
  fairnessReason: string;
  fairnessHistory: FairnessLog[];
  reportUnfairness: (feedback: string) => Promise<{ suggestion: PathVector, reason: string }>;
  applyFairnessTweak: (vector: PathVector, reason: string) => void;

  user: { name: string; email: string; neuroType?: string } | null;
  googleAccessToken: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: (accessToken: string) => Promise<void>;
  logout: () => void;

  isLogoutModalOpen: boolean;
  openLogoutModal: () => void;
  closeLogoutModal: () => void;

  isChatWidgetOpen: boolean;
  toggleChatWidget: () => void;

  dashboardStats: DashboardStats;
  achievements: Achievement[];
  fetchDashboardStats: () => Promise<void>;
  triggerWeeklySummary: () => void;
  updateFocusGoal: (minutes: number) => void;

  selectedSubjects: string[];
  extraLearningComments: string;
  updateLearningPreferences: (subjects: string[], comments: string) => void;

  activeCourse: ActiveCourse | null;
  startedCourses: ActiveCourse[];

  startCourse: (course: ActiveCourse) => void;
  addToPath: (course: ActiveCourse) => void;
  resumeCourse: (courseId: string) => void;

  navigatedFromResume: boolean;
  acknowledgeResumeNavigation: () => void;

  lessonSearchQuery: string;
  setLessonSearchQuery: (query: string) => void;

  savedLessons: Lesson[];
  toggleSavedLesson: (lesson: Lesson) => void;

  bookmarks: string[];
  toggleBookmark: (lessonId: string) => void;

  lessonNotes: Record<string, string>;
  updateLessonNote: (videoId: string, note: string) => void;
  completeLesson: (videoId: string) => void;
  rateLesson: (videoId: string, rating: number) => void;

  videoProgress: Record<string, number>;
  updateVideoProgress: (videoId: string, seconds: number) => void;
  playlists: Playlist[];
  createPlaylist: (name: string, videoIds?: string[]) => void;
  addToPlaylist: (playlistId: string, videoId: string) => void;

  questions: Question[];
  fetchQuestions: () => Promise<void>;
  currentQuestionIndex: number;
  answers: Record<number, number>;
  setAnswer: (questionId: number, optionIndex: number) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  resetQuiz: () => void;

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
  profile: 'General',
  contentScaling: 100,
  bigTextMode: false,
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
  highlightHover: false,
  bigCursor: false,
  sensoryIntensity: 0,
  noSurpriseMode: false,
  brightness: 100,
  appVolume: 1,
  isQuietMode: false,
  animationSpeed: 1,
  voiceControlEnabled: true // Default enabled for demo
};

const DEFAULT_PATH_VECTOR: PathVector = {
  audio: 0.5,
  pacing: 0.5,
  nav_aids: 0.5,
  math_support: 0.5,
  sensory_load: 0.5
};

const MOCK_ACHIEVEMENTS: Achievement[] = [
  { id: '1', title: '10 Videos Watched', description: 'You are on a roll!', icon: 'Video', unlockedAt: new Date().toISOString() },
  { id: '2', title: 'Focus Master', description: 'Completed a 25m focus session', icon: 'Zap', unlockedAt: new Date(Date.now() - 86400000).toISOString() },
  { id: '3', title: 'Early Bird', description: 'Completed a lesson before 9AM', icon: 'Sun' },
];

export const useStore = create<AppState>((set, get) => ({
  currentScreen: 'login',
  setScreen: (screen) => set({ currentScreen: screen, navigatedFromResume: false }),

  theme: THEMES.ADHD,
  pathVector: DEFAULT_PATH_VECTOR,

  initializePreferences: () => {
    const savedMode = localStorage.getItem('neuroPath_mode');
    if (savedMode && THEMES[savedMode]) {
      set({ theme: THEMES[savedMode] });
    }

    const savedSettings = localStorage.getItem('neuroPath_settings');
    if (savedSettings) {
      try {
        set({ accessibilitySettings: { ...DEFAULT_ACCESSIBILITY_SETTINGS, ...JSON.parse(savedSettings) } });
      } catch (e) { console.error("Failed to parse settings", e); }
    }

    const savedTour = localStorage.getItem('neuroPath_tourCompleted');
    if (savedTour) {
      set({ hasSeenTour: true });
    }

    const savedVector = localStorage.getItem('neuroPath_vector');
    if (savedVector) {
      try {
        set({ pathVector: JSON.parse(savedVector) });
      } catch (e) { }
    }

    const savedBookmarks = localStorage.getItem('neuroPath_bookmarks');
    if (savedBookmarks) {
      try {
        set({ bookmarks: JSON.parse(savedBookmarks) });
      } catch (e) { }
    }

    const savedPresets = localStorage.getItem('neuroPath_presets');
    if (savedPresets) {
      try {
        set({ presets: JSON.parse(savedPresets) });
      } catch (e) { }
    }

    const savedOverload = localStorage.getItem('neuroPath_overloadHistory');
    if (savedOverload) {
      try {
        set({ overloadHistory: JSON.parse(savedOverload) });
      } catch (e) { }
    }

    // Load Fairness History
    const savedFairness = localStorage.getItem('neuroPath_fairnessHistory');
    if (savedFairness) {
      try {
        set({ fairnessHistory: JSON.parse(savedFairness) });
      } catch (e) { }
    }

    const savedSessions = localStorage.getItem('neuroPath_sessions');
    if (savedSessions) {
      try {
        const sessions = JSON.parse(savedSessions);
        set({ sessionLogs: sessions });

        const hours = sessions.map((t: number) => new Date(t).getHours());
        if (hours.length > 0) {
          const counts = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 };
          hours.forEach((h: number) => {
            if (h >= 5 && h < 12) counts.Morning++;
            else if (h >= 12 && h < 17) counts.Afternoon++;
            else if (h >= 17 && h < 23) counts.Evening++;
            else counts.Night++;
          });
          const optimal = Object.keys(counts).reduce((a, b) => counts[a as keyof typeof counts] > counts[b as keyof typeof counts] ? a : b);
          set({ optimalStudyTime: optimal });
        }
      } catch (e) { }
    }
  },

  setMode: (modeName) => {
    const theme = THEMES[modeName] || THEMES.General;
    set({ theme });
    localStorage.setItem('neuroPath_mode', modeName);

    const currentSettings = get().accessibilitySettings;
    const newSettings = { ...currentSettings, profile: modeName as any };

    if (modeName === 'Dyslexia') {
      newSettings.readingGuide = true;
    } else if (modeName === 'ASD') {
      newSettings.muteSounds = false;
      newSettings.stopAnimations = true;
      newSettings.contrast = 'light';
      newSettings.sensoryIntensity = 5;
    } else if (modeName === 'ADHD') {
      newSettings.highlightHover = true;
    } else if (modeName === 'General') {
      newSettings.stopAnimations = false;
      newSettings.muteSounds = false;
      newSettings.sensoryIntensity = 0;
    }

    set({ accessibilitySettings: newSettings });
    localStorage.setItem('neuroPath_settings', JSON.stringify(newSettings));

    get().showNotification(`${theme.name} Mode activated`, 'success');
    get().saveNeuroType(modeName);
  },

  determineTheme: () => {
    const scores = get().getScores();
    const categories = [
      { id: 'ADHD', score: scores.adhd },
      { id: 'ASD', score: scores.asd },
      { id: 'Dyslexia', score: scores.dyslexia },
      { id: 'Dyspraxia', score: scores.dyspraxia },
      { id: 'Dyscalculia', score: scores.dyscalculia },
    ];
    const max = categories.reduce((prev, current) => (prev.score > current.score) ? prev : current);
    const selectedTheme = max.score > 0 && THEMES[max.id] ? THEMES[max.id] : THEMES.General;
    const modeId = max.score > 0 ? max.id : 'General';

    const newVector: PathVector = {
      audio: scores.dyslexia / 100,
      pacing: scores.adhd / 100,
      nav_aids: Math.max(scores.dyspraxia, scores.adhd) / 100,
      math_support: scores.dyscalculia / 100,
      sensory_load: Math.max(0, 1 - (scores.asd / 100))
    };

    set({ theme: selectedTheme, pathVector: newVector });
    localStorage.setItem('neuroPath_vector', JSON.stringify(newVector));

    const currentSettings = get().accessibilitySettings;
    const autoSettings = { ...currentSettings };

    if (newVector.sensory_load < 0.4) {
      autoSettings.stopAnimations = true;
      autoSettings.sensoryIntensity = 7;
    }
    if (newVector.nav_aids > 0.6) {
      autoSettings.highlightLinks = true;
      autoSettings.bigCursor = true;
    }

    set({ accessibilitySettings: autoSettings });
    localStorage.setItem('neuroPath_settings', JSON.stringify(autoSettings));

    get().saveNeuroType(modeId);
    localStorage.setItem('neuroPath_mode', modeId);
  },

  saveNeuroType: async (neuroType: string) => {
    const user = get().user;
    if (user) {
      try {
        await api.updateNeuroType(user.email, neuroType);
        set({ user: { ...user, neuroType } });
      } catch (err) {
        console.error("Failed to save neuroType preference", err);
      }
    }
  },

  mood: null,
  setMood: (mood) => set({ mood }),
  isOverloaded: false,
  setOverloaded: (status) => set({ isOverloaded: status }),
  showConfetti: false,
  triggerConfetti: () => {
    const { theme } = get();
    if (theme.name === 'ASD') return;
    set({ showConfetti: true });
    setTimeout(() => set({ showConfetti: false }), 4000);
  },
  toggleQuietMode: () => set(state => {
    const isQuiet = !state.accessibilitySettings.isQuietMode;
    const newSettings = {
      ...state.accessibilitySettings,
      isQuietMode: isQuiet,
      muteSounds: isQuiet,
      appVolume: isQuiet ? 0 : 1,
      brightness: isQuiet ? 70 : 100,
      stopAnimations: isQuiet,
      hideImages: isQuiet,
      sensoryIntensity: isQuiet ? 8 : state.accessibilitySettings.sensoryIntensity
    };

    state.showNotification(isQuiet ? "Quiet Mode Enabled" : "Quiet Mode Disabled", "info");
    return { accessibilitySettings: newSettings };
  }),

  overloadHistory: [],
  logOverloadEvent: (min) => {
    const hist = [...get().overloadHistory, min];
    set({ overloadHistory: hist });
    localStorage.setItem('neuroPath_overloadHistory', JSON.stringify(hist));
  },

  presets: [],
  savePreset: (name) => {
    const newPreset = { id: Date.now().toString(), name, settings: get().accessibilitySettings };
    const updatedPresets = [...get().presets, newPreset];
    set({ presets: updatedPresets });
    localStorage.setItem('neuroPath_presets', JSON.stringify(updatedPresets));
    get().showNotification(`Preset "${name}" saved!`, "success");
  },
  applyPreset: (id) => {
    const preset = get().presets.find(p => p.id === id);
    if (preset) {
      get().updateAccessibilitySetting(preset.settings);
      get().showNotification(`Applied "${preset.name}" preset`, "success");
    }
  },
  deletePreset: (id) => {
    const updated = get().presets.filter(p => p.id !== id);
    set({ presets: updated });
    localStorage.setItem('neuroPath_presets', JSON.stringify(updated));
  },

  struggleDetected: false,
  struggleType: null,
  setStruggleDetected: (status, type = null) => {
    if (get().struggleDetected === status) return;
    set({ struggleDetected: status, struggleType: type });
  },

  // Crisis Detection
  isCrisisModalOpen: false,
  setCrisisModalOpen: (isOpen) => set({ isCrisisModalOpen: isOpen }),

  // Onboarding Tour
  hasSeenTour: false,
  completeTour: () => {
    set({ hasSeenTour: true });
    localStorage.setItem('neuroPath_tourCompleted', 'true');
  },

  // Weekly Insight
  isInsightModalOpen: false,
  toggleInsightModal: () => set((state) => ({ isInsightModalOpen: !state.isInsightModalOpen })),

  sessionLogs: [],
  optimalStudyTime: "Morning",
  logStudySession: () => {
    const now = Date.now();
    const currentLogs = [...get().sessionLogs, now];

    const hours = currentLogs.map(t => new Date(t).getHours());
    const counts = { Morning: 0, Afternoon: 0, Evening: 0, Night: 0 };
    hours.forEach(h => {
      if (h >= 5 && h < 12) counts.Morning++;
      else if (h >= 12 && h < 17) counts.Afternoon++;
      else if (h >= 17 && h < 23) counts.Evening++;
      else counts.Night++;
    });

    const optimal = Object.keys(counts).reduce((a, b) => counts[a as keyof typeof counts] > counts[b as keyof typeof counts] ? a : b);

    set({ sessionLogs: currentLogs, optimalStudyTime: optimal });
    localStorage.setItem('neuroPath_sessions', JSON.stringify(currentLogs));
  },

  difficultyLevel: 5,
  adaptDifficulty: (performance) => {
    set((state) => {
      let newDifficulty = state.difficultyLevel;
      if (performance === 'pass') newDifficulty = Math.min(10, state.difficultyLevel + 1);
      else if (performance === 'struggle' || performance === 'fail') newDifficulty = Math.max(1, state.difficultyLevel - 1);

      return { difficultyLevel: newDifficulty };
    });
    const level = get().difficultyLevel;
    get().showNotification(`Content adapted. Difficulty level: ${level}/10`, 'info');
  },

  videoSkipCount: 0,
  lastVideoSelectTime: 0,
  trackVideoSelection: () => {
    const now = Date.now();
    const last = get().lastVideoSelectTime;
    const diff = now - last;

    get().logStudySession();

    if (diff < 30000 && last !== 0) {
      const newCount = get().videoSkipCount + 1;
      set({ videoSkipCount: newCount });

      if (newCount >= 3) {
        const currentVec = get().pathVector;
        const adaptedVec = {
          ...currentVec,
          pacing: Math.min(1, currentVec.pacing + 0.2),
          sensory_load: Math.max(0, currentVec.sensory_load - 0.2)
        };
        set({ pathVector: adaptedVec, videoSkipCount: 0 });
        get().showNotification("Adapting content to be shorter and calmer.", "info");
      }
    } else {
      set({ videoSkipCount: 0 });
    }
    set({ lastVideoSelectTime: now });
  },

  videosSinceLastQuiz: 0,
  isPopQuizOpen: false,
  closePopQuiz: () => set({ isPopQuizOpen: false, videosSinceLastQuiz: 0 }),

  notification: null,
  showNotification: (message, type = 'info') => {
    set({ notification: { message, type, id: Date.now() } });
    setTimeout(() => {
      set({ notification: null });
    }, 3000);
  },
  clearNotification: () => set({ notification: null }),

  isOffline: !navigator.onLine,
  setOffline: (status) => {
    set({ isOffline: status });
    if (status) get().showNotification("You are offline. Showing saved library.", "info");
    else get().showNotification("You are back online!", "success");
  },
  pwaPrompt: null,
  setPwaPrompt: (event) => set({ pwaPrompt: event }),

  isFocusTimerRunning: false,
  focusTimeRemaining: 0,
  initialFocusTime: 0,
  startFocusTimer: (minutes) => {
    get().logStudySession();
    set({
      isFocusTimerRunning: true,
      focusTimeRemaining: minutes * 60,
      initialFocusTime: minutes * 60
    });
  },
  stopFocusTimer: () => set({ isFocusTimerRunning: false, focusTimeRemaining: 0 }),
  tickFocusTimer: () => set((state) => {
    let newFocusTimeToday = state.dashboardStats.focusTimeToday;
    if (state.focusTimeRemaining % 60 === 0) {
      newFocusTimeToday += 1;
    }

    const newStats = { ...state.dashboardStats, focusTimeToday: newFocusTimeToday };

    if (state.focusTimeRemaining <= 0) {
      state.showNotification("Focus Session Complete! Great job.", "success");
      return { isFocusTimerRunning: false, focusTimeRemaining: 0, dashboardStats: newStats };
    }
    const total = state.initialFocusTime;
    if (state.focusTimeRemaining === Math.floor(total / 2)) {
      state.showNotification("Halfway there! Take a gentle breath.", "info");
    }
    if (state.focusTimeRemaining === 60) {
      state.showNotification("1 minute remaining. Wrap up.", "info");
    }
    return { focusTimeRemaining: state.focusTimeRemaining - 1, dashboardStats: newStats };
  }),

  isTTSEnabled: false,
  toggleTTS: () => set((state) => {
    if (state.isTTSEnabled) {
      window.speechSynthesis.cancel();
    }
    return { isTTSEnabled: !state.isTTSEnabled };
  }),

  accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS,
  updateAccessibilitySetting: (newSettings) => set((state) => {
    const updated = { ...state.accessibilitySettings, ...newSettings };
    localStorage.setItem('neuroPath_settings', JSON.stringify(updated));
    return { accessibilitySettings: updated };
  }),
  resetAccessibilitySettings: () => {
    set({ accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS });
    set({ theme: THEMES.General });
    localStorage.removeItem('neuroPath_settings');
    localStorage.removeItem('neuroPath_mode');
    get().showNotification("Settings reset to defaults", "info");
  },

  lastSpokenPhrase: '',
  setLastSpokenPhrase: (text) => set({ lastSpokenPhrase: text }),

  isDictating: false,
  setIsDictating: (status) => set({ isDictating: status }),

  // Last Completion Event Tracker
  lastCompletionEvent: 0,

  // Fairness & Audit
  disparityScore: 0.05,
  fairnessReason: "Balanced pacing for diverse neuro-groups.",
  fairnessHistory: [],
  reportUnfairness: async (feedback: string) => {
    // Simulate Gemini Processing
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Heuristic logic to mock "AI Suggestions" based on feedback keywords
    const current = get().pathVector;
    let suggestion = { ...current };
    let reason = "Analysis suggests balancing cognitive load based on feedback.";

    if (feedback.toLowerCase().includes("fast") || feedback.toLowerCase().includes("speed")) {
      suggestion.pacing = Math.max(0.1, current.pacing - 0.2);
      reason = "User feedback indicates pacing is too fast. Reducing pacing coefficient by 0.2 to accommodate slower processing speeds.";
    } else if (feedback.toLowerCase().includes("bright") || feedback.toLowerCase().includes("color")) {
      suggestion.sensory_load = Math.max(0.1, current.sensory_load - 0.2);
      reason = "User reports sensory discomfort. Lowering sensory load vector to reduce visual intensity.";
    } else if (feedback.toLowerCase().includes("text") || feedback.toLowerCase().includes("read")) {
      suggestion.audio = Math.min(1, current.audio + 0.2);
      reason = "Reading difficulty reported. Increasing audio support preference to compensate for text-heavy content.";
    }

    return { suggestion, reason };
  },
  applyFairnessTweak: (vector, reason) => {
    const oldVector = get().pathVector;
    const newScore = Math.max(0.01, get().disparityScore - 0.01); // Simulate improvement

    const log: FairnessLog = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      oldVector,
      newVector: vector,
      reason,
      disparityScore: newScore,
      action: 'tweak'
    };

    set(state => ({
      pathVector: vector,
      disparityScore: newScore,
      fairnessReason: "Manually adjusted based on user fairness feedback.",
      fairnessHistory: [log, ...state.fairnessHistory].slice(0, 5) // Keep last 5
    }));

    localStorage.setItem('neuroPath_fairnessHistory', JSON.stringify(get().fairnessHistory));
    localStorage.setItem('neuroPath_vector', JSON.stringify(vector));
    get().showNotification("Fairness tweak applied & audited.", "success");
  },

  user: null,
  googleAccessToken: null,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.login(email, password);
      let storedTheme = THEMES.ADHD;
      if (data.user.neuroType && THEMES[data.user.neuroType]) {
        storedTheme = THEMES[data.user.neuroType];
      } else if (data.user.neuroType === 'General') {
        storedTheme = THEMES.General;
      }
      localStorage.setItem('neuroPath_mode', data.user.neuroType || 'General');
      set({
        user: data.user,
        currentScreen: 'dashboard',
        isLoading: false,
        theme: storedTheme
      });

      const mood = get().mood;
      get().showNotification(`Welcome back, ${data.user.name}! ${mood ? 'We see you\'re feeling ' + mood : ''}`, 'success');
      get().fetchDashboardStats();
    } catch (err: any) {
      set({ error: err.message || 'Login failed', isLoading: false });
      get().showNotification(err.message || 'Login failed', 'error');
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
        theme: THEMES.General
      });
      get().showNotification("Account created successfully!", 'success');
    } catch (err: any) {
      set({ error: err.message || 'Signup failed', isLoading: false });
      get().showNotification(err.message || 'Signup failed', 'error');
    }
  },

  loginWithGoogle: async (accessToken: string) => {
    set({ isLoading: true, error: null });
    try {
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
      get().showNotification(`Welcome back, ${googleUser.name}!`, 'success');
      get().fetchDashboardStats();
    } catch (err: any) {
      set({ error: "Google Login failed", isLoading: false });
      get().showNotification("Google Login failed", 'error');
    }
  },

  logout: () => {
    set({
      user: null, googleAccessToken: null, currentScreen: 'login', answers: {},
      currentQuestionIndex: 0, error: null, isLogoutModalOpen: false, questions: [],
      theme: THEMES.ADHD, activeCourse: null, startedCourses: [], selectedSubjects: [],
      extraLearningComments: '', accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS,
      isFocusTimerRunning: false, focusTimeRemaining: 0, savedLessons: [], lessonNotes: {},
      videoProgress: {}, mood: null, bookmarks: [], videosSinceLastQuiz: 0, isPopQuizOpen: false,
      sessionLogs: [], overloadHistory: [], presets: [], isDictating: false, lastCompletionEvent: 0,
      fairnessHistory: [], isCrisisModalOpen: false, hasSeenTour: false, isInsightModalOpen: false
    });
    localStorage.removeItem('neuroPath_mode');
    localStorage.removeItem('neuroPath_settings');
    localStorage.removeItem('neuroPath_bookmarks');
    localStorage.removeItem('neuroPath_presets');
    localStorage.removeItem('neuroPath_overloadHistory');
    localStorage.removeItem('neuroPath_fairnessHistory');
    localStorage.removeItem('neuroPath_tourCompleted');
  },

  isLogoutModalOpen: false,
  openLogoutModal: () => set({ isLogoutModalOpen: true }),
  closeLogoutModal: () => set({ isLogoutModalOpen: false }),

  isChatWidgetOpen: false,
  toggleChatWidget: () => set((state) => ({ isChatWidgetOpen: !state.isChatWidgetOpen })),

  dashboardStats: {
    overallProgress: 0, completedTasks: 0, studyTimeHours: 0, studyTimeMinutes: 0,
    focusScore: 0, activeModules: 0, learningStreak: 0, avgFocusTime: 0,
    dailyGoalTarget: 2, dailyGoalCurrent: 0, focusGoalMinutes: 60, focusTimeToday: 35,
    favoriteTopics: ['Math', 'Physics']
  },
  achievements: MOCK_ACHIEVEMENTS,
  fetchDashboardStats: async () => {
    const user = get().user;
    if (!user) return;
    try {
      const stats = await api.getDashboardStats(user.email);
      set((state) => ({
        dashboardStats: {
          ...stats,
          dailyGoalTarget: 2,
          dailyGoalCurrent: stats.dailyGoalCurrent || 0,
          focusGoalMinutes: state.dashboardStats.focusGoalMinutes,
          focusTimeToday: state.dashboardStats.focusTimeToday,
          favoriteTopics: ['Mathematics', 'Science'] // Mocked for demo if not in API
        }
      }));
    } catch (err) { console.error("Failed to fetch dashboard stats", err); }
  },
  triggerWeeklySummary: () => {
    get().showNotification("📧 Weekly Summary Report sent to your email!", "success");
  },
  updateFocusGoal: (minutes: number) => set(state => ({
    dashboardStats: { ...state.dashboardStats, focusGoalMinutes: minutes }
  })),

  activeCourse: null,
  startedCourses: [],
  selectedSubjects: [],
  extraLearningComments: '',
  lessonSearchQuery: '',
  navigatedFromResume: false,
  acknowledgeResumeNavigation: () => set({ navigatedFromResume: false }),
  setLessonSearchQuery: (query) => set({ lessonSearchQuery: query }),
  updateLearningPreferences: (subjects, comments) => set({ selectedSubjects: subjects, extraLearningComments: comments }),

  startCourse: (course) => set((state) => {
    const exists = state.startedCourses.find(c => c.id === course.id);
    let newStartedCourses = exists ? [course, ...state.startedCourses.filter(c => c.id !== course.id)] : [course, ...state.startedCourses];
    return {
      activeCourse: course, startedCourses: newStartedCourses,
      dashboardStats: { ...state.dashboardStats, activeModules: !exists ? state.dashboardStats.activeModules + 1 : state.dashboardStats.activeModules }
    };
  }),

  addToPath: (course) => set((state) => {
    const exists = state.startedCourses.find(c => c.id === course.id);
    let newStartedCourses = exists ? [course, ...state.startedCourses.filter(c => c.id !== course.id)] : [course, ...state.startedCourses];
    return {
      startedCourses: newStartedCourses,
      dashboardStats: { ...state.dashboardStats, activeModules: !exists ? state.dashboardStats.activeModules + 1 : state.dashboardStats.activeModules }
    };
  }),

  resumeCourse: (courseId) => set((state) => {
    const course = state.startedCourses.find(c => c.id === courseId);
    return course ? { activeCourse: course, currentScreen: 'my-lessons', navigatedFromResume: true } : {};
  }),

  savedLessons: [],
  toggleSavedLesson: (lesson) => set((state) => {
    const exists = state.savedLessons.find(l => l.id === lesson.id);
    if (exists) {
      state.showNotification("Removed from library", "info");
      return { savedLessons: state.savedLessons.filter(l => l.id !== lesson.id) };
    } else {
      state.showNotification("Saved to library", "success");
      return { savedLessons: [...state.savedLessons, lesson] };
    }
  }),

  bookmarks: [],
  toggleBookmark: (lessonId) => set((state) => {
    const exists = state.bookmarks.includes(lessonId);
    const newBookmarks = exists
      ? state.bookmarks.filter(id => id !== lessonId)
      : [...state.bookmarks, lessonId];

    localStorage.setItem('neuroPath_bookmarks', JSON.stringify(newBookmarks));
    state.showNotification(exists ? "Bookmark removed" : "Bookmark added", "info");
    return { bookmarks: newBookmarks };
  }),

  lessonNotes: {},
  updateLessonNote: (videoId, note) => set((state) => ({ lessonNotes: { ...state.lessonNotes, [videoId]: note } })),

  videoProgress: {},
  updateVideoProgress: (videoId, seconds) => set(state => ({
    videoProgress: { ...state.videoProgress, [videoId]: seconds }
  })),

  playlists: [{ id: '1', name: 'My Favorites', videoIds: [] }],
  createPlaylist: (name, videoIds = []) => set(state => ({
    playlists: [...state.playlists, { id: Date.now().toString(), name, videoIds }]
  })),
  addToPlaylist: (playlistId, videoId) => set(state => ({
    playlists: state.playlists.map(p => p.id === playlistId ? { ...p, videoIds: [...p.videoIds, videoId] } : p)
  })),

  completeLesson: (videoId) => set((state) => {
    state.adaptDifficulty('pass');

    let updatedStarted = state.startedCourses.map(c => {
      if (c.id === videoId) return { ...c, completedModules: Math.min(c.completedModules + 1, c.totalModules), progress: 100 };
      return c;
    });

    let updatedActive = state.activeCourse?.id === videoId
      ? { ...state.activeCourse, completedModules: Math.min(state.activeCourse.completedModules + 1, state.activeCourse.totalModules), progress: 100 }
      : state.activeCourse;

    state.showNotification("Lesson marked as complete! +1 to Daily Goal", "success");

    const newDaily = state.dashboardStats.dailyGoalCurrent + 1;
    if (newDaily === state.dashboardStats.dailyGoalTarget) {
      setTimeout(() => state.showNotification("🎉 Daily Goal Reached!", "success"), 1000);
    }

    state.triggerConfetti();

    const newVideoCount = state.videosSinceLastQuiz + 1;
    const triggerQuiz = newVideoCount >= 3;

    return {
      startedCourses: updatedStarted,
      activeCourse: updatedActive,
      dashboardStats: {
        ...state.dashboardStats,
        completedTasks: state.dashboardStats.completedTasks + 1,
        dailyGoalCurrent: newDaily
      },
      videosSinceLastQuiz: triggerQuiz ? 3 : newVideoCount,
      isPopQuizOpen: triggerQuiz,
      lastCompletionEvent: Date.now() // Trigger praise event
    };
  }),

  rateLesson: (videoId, rating) => {
    if (rating <= 2) get().adaptDifficulty('struggle');
    else if (rating === 5) get().adaptDifficulty('pass');

    get().showNotification(`Rated ${rating} stars. Thanks for the feedback!`, 'success');
  },

  questions: [],
  fetchQuestions: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getQuestions();
      set({ questions: data, isLoading: false });
    } catch (err: any) {
      set({ error: "Failed to load questions.", isLoading: false });
      get().showNotification("Failed to load questions.", "error");
    }
  },

  currentQuestionIndex: 0,
  answers: {},
  setAnswer: (qId, oIdx) => set((state) => ({ answers: { ...state.answers, [qId]: oIdx } })),
  nextQuestion: () => set((state) => ({ currentQuestionIndex: state.currentQuestionIndex + 1 })),
  prevQuestion: () => set((state) => ({ currentQuestionIndex: Math.max(0, state.currentQuestionIndex - 1) })),
  resetQuiz: () => set({ currentQuestionIndex: 0, answers: {} }),

  getScores: () => {
    const { answers, questions } = get();
    if (questions.length === 0) return { total: 0, answersScore: 0, errorScore: 0, adhd: 0, asd: 0, dyslexia: 0, dyspraxia: 0, dyscalculia: 0 };

    const answeredCount = Object.keys(answers).length;
    let totalScoreRaw = 0;
    let adhdRaw = 0, asdRaw = 0, dyslexiaRaw = 0, dyspraxiaRaw = 0, dyscalculiaRaw = 0;

    Object.entries(answers).forEach(([qIdStr, optionIdx]) => {
      const qId = parseInt(qIdStr);
      const question = questions.find(q => q.id === qId);
      if (question) {
        const score = SCORE_MAP[question.options[optionIdx as number]] ?? 0;
        totalScoreRaw += score;
        if (question.category === 'ADHD') adhdRaw += score;
        else if (question.category === 'ASD') asdRaw += score;
        else if (question.category === 'Dyslexia') dyslexiaRaw += score;
        else if (question.category === 'Dyspraxia') dyspraxiaRaw += score;
        else if (question.category === 'Dyscalculia') dyscalculiaRaw += score;
      }
    });

    const calc = (sum: number, count: number) => count === 0 ? 0 : Math.round(sum / count);
    const counts = {
      ADHD: questions.filter(q => q.category === 'ADHD').length,
      ASD: questions.filter(q => q.category === 'ASD').length,
      Dyslexia: questions.filter(q => q.category === 'Dyslexia').length,
      Dyspraxia: questions.filter(q => q.category === 'Dyspraxia').length,
      Dyscalculia: questions.filter(q => q.category === 'Dyscalculia').length
    };

    return {
      total: calc(totalScoreRaw, questions.length),
      answersScore: Math.round((answeredCount / questions.length) * 100),
      errorScore: 6,
      adhd: calc(adhdRaw, counts.ADHD),
      asd: calc(asdRaw, counts.ASD),
      dyslexia: calc(dyslexiaRaw, counts.Dyslexia),
      dyspraxia: calc(dyspraxiaRaw, counts.Dyspraxia),
      dyscalculia: calc(dyscalculiaRaw, counts.Dyscalculia),
    };
  }
}));
