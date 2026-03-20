import { create } from 'zustand';
import { api } from './utils/api';

type Screen = 'login' | 'signup' | 'welcome' | 'quiz' | 'results' | 'dashboard' | 'learning-path' | 'progress' | 'insights' | 'my-lessons' | 'saved-lessons' | 'settings' | 'about' | 'community' | 'summary' | 'reset-password';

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
  focusGoalMinutes: number;
  focusTimeToday: number;
  favoriteTopics: string[];
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  channelTitle: string;
  publishTime: string;
  duration?: string;
  isCompleted?: boolean;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  institution?: string;
  year?: string;
  reason?: string;
  sourceType?: 'selected' | 'recommended';
  selectedByUser?: boolean;
  orderIndex?: number;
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
  audio: number;
  pacing: number;
  nav_aids: number;
  math_support: number;
  sensory_load: number;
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

// Research-based color schemes for each neurotype:
// ADHD: High-contrast blues for focus and dopamine stimulation
// ASD: Muted teals/greens — calming, low sensory overload
// Dyslexia: Warm cream/amber — reduces visual stress (Irlen Syndrome research)
// Dyspraxia: Clear blues — high contrast for navigation clarity
// Dyscalculia: Distinct purples — visual differentiation for number processing
const THEMES: Record<string, Theme> = {
  ADHD: { name: 'ADHD', mainBg: '#F0F4FF', sidebarBg: '#DBEAFE', cardBg: '#FFFFFF', primaryText: '#1E293B', secondaryText: '#475569', highlight: '#2563EB', icon: '#2563EB', progressBar: '#22C55E', progressTrack: '#CBD5E1' },
  ASD: { name: 'ASD', mainBg: '#F0FDFA', sidebarBg: '#CCFBF1', cardBg: '#F7FDFB', primaryText: '#134E4A', secondaryText: '#5F7A76', highlight: '#0D9488', icon: '#0D9488', progressBar: '#2DD4BF', progressTrack: '#CBD5E1' },
  Dyslexia: { name: 'Dyslexia', mainBg: '#FFFBEB', sidebarBg: '#FEF3C7', cardBg: '#FFFEF5', primaryText: '#451A03', secondaryText: '#78350F', highlight: '#B45309', icon: '#B45309', progressBar: '#F59E0B', progressTrack: '#D6D3D1' },
  Dyspraxia: { name: 'Dyspraxia', mainBg: '#EFF6FF', sidebarBg: '#DBEAFE', cardBg: '#FFFFFF', primaryText: '#1E3A5F', secondaryText: '#3B6998', highlight: '#0369A1', icon: '#0369A1', progressBar: '#38BDF8', progressTrack: '#CBD5E1' },
  Dyscalculia: { name: 'Dyscalculia', mainBg: '#FAF5FF', sidebarBg: '#EDE9FE', cardBg: '#FEFCFF', primaryText: '#2E1065', secondaryText: '#6B21A8', highlight: '#7C3AED', icon: '#7C3AED', progressBar: '#A78BFA', progressTrack: '#D4D4D8' },
  General: { name: 'General', mainBg: '#F9FAFB', sidebarBg: '#EEF2FF', cardBg: '#FFFFFF', primaryText: '#111827', secondaryText: '#4B5563', highlight: '#2563EB', icon: '#2563EB', progressBar: '#22C55E', progressTrack: '#D1D5DB' }
};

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
  sensoryIntensity: number;
  noSurpriseMode: boolean;
  brightness: number;
  appVolume: number;
  isQuietMode: boolean;
  animationSpeed: number;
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
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;

  theme: Theme;
  pathVector: PathVector;
  setMode: (modeName: string) => void;
  initializePreferences: () => Promise<void>;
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
  isCrisisModalOpen: boolean;
  setCrisisModalOpen: (isOpen: boolean) => void;
  hasSeenTour: boolean;
  completeTour: () => void;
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
  isDictating: boolean;
  setIsDictating: (status: boolean) => void;
  lastCompletionEvent: number;

  disparityScore: number;
  fairnessReason: string;
  fairnessHistory: FairnessLog[];
  reportUnfairness: (feedback: string) => Promise<{ suggestion: PathVector, reason: string }>;
  applyFairnessTweak: (vector: PathVector, reason: string) => void;

  user: {
    name: string;
    email: string;
    neuroType?: string;
    role?: 'student' | 'parent' | 'teacher' | 'admin';
    pathVector?: any;
    passwordResetRequired?: boolean;
  } | null;
  googleAccessToken: string | null;
  isLoading: boolean;
  error: string | null;

  // Auth Actions
  requestMagicLink: (email: string, name?: string, role?: string) => Promise<string | undefined>;
  verifyMagicLink: (token: string) => Promise<void>;
  loginWithGoogle: (accessToken: string) => Promise<void>;
  loginAnonymously: (role?: string) => Promise<void>;
  logout: () => void;
  simulateCompromise: () => Promise<void>;
  deleteAccount: () => Promise<void>;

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
  recommendedJourneys: { title: string; query: string; reason: string }[];
  updateLearningPreferences: (subjects: string[], comments: string) => void;
  generateLearningPathFromPreferences: (subjects: string[], comments: string) => Promise<void>;
  resetLearningProfile: () => Promise<void>;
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
  toggleBookmark: (lessonId: string, lesson?: Lesson) => void;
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
  getScores: () => any;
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
  voiceControlEnabled: true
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

const hasCompletedOnboarding = (pathVector: any) => {
  return !!pathVector && typeof pathVector === 'object' && Object.keys(pathVector).length > 0;
};

/**
 * Fetches user's learning path, lesson progress, completed videos, and stats
 * from the backend and restores them into both the store and localStorage.
 * This ensures data persists across logout/login cycles.
 */
const restoreUserDataFromBackend = async (set: any, get: any) => {
  try {
    // 1. Fetch learning path (courses, journeys, selected focus)
    const pathData = await api.getCurrentLearningPath();
    if (pathData && pathData.lessons && pathData.lessons.length > 0) {
      const lessons = (pathData.lessons || []).map((lesson: any, index: number) => ({
        ...lesson,
        orderIndex: lesson.orderIndex ?? index,
        totalModules: lesson.totalModules ?? 1,
        completedModules: lesson.completedModules ?? 0,
        progress: lesson.progress ?? 0,
        startedAt: lesson.startedAt || new Date().toISOString(),
      }));
      const sorted = [...lessons].sort((a: any, b: any) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
      const nextCourse = sorted.find((c: any) => (c.progress || 0) < 100) || sorted[0] || null;

      localStorage.setItem('neuroPath_startedCourses', JSON.stringify(sorted));
      localStorage.setItem('neuroPath_recommendedJourneys', JSON.stringify(pathData.recommendedJourneys || []));
      localStorage.setItem('neuroPath_selectedSubjects', JSON.stringify(pathData.selectedFocus || []));
      if (nextCourse?.id) localStorage.setItem('neuroPath_activeCourseId', nextCourse.id);

      set({
        startedCourses: sorted,
        activeCourse: nextCourse,
        recommendedJourneys: pathData.recommendedJourneys || [],
        selectedSubjects: pathData.selectedFocus || [],
      });
    }

    // 2. Fetch all lesson progress from backend
    try {
      const progressData = await api.getAllLessonProgress();
      if (progressData && progressData.progress && progressData.progress.length > 0) {
        const videoProgressMap: Record<string, number> = {};
        const completedVideoIds: string[] = [];

        for (const p of progressData.progress) {
          const videoId = p.lessonId || p.videoId;
          if (!videoId) continue;
          const currentSec = p.currentSeconds || p.timestamp || 0;
          const durationSec = p.durationSeconds || 0;
          videoProgressMap[videoId] = currentSec;

          // Mark as completed if progress is near duration
          if (p.completed || (durationSec > 0 && currentSec >= durationSec - 5)) {
            completedVideoIds.push(videoId);
          }
        }

        localStorage.setItem('neuroPath_videoProgress', JSON.stringify(videoProgressMap));
        set({ videoProgress: videoProgressMap });

        // Update startedCourses with completion status from lesson_progress
        if (completedVideoIds.length > 0) {
          set((state: any) => {
            const updatedCourses = state.startedCourses.map((c: any) => {
              if (completedVideoIds.includes(c.id)) {
                return { ...c, progress: 100, completedModules: c.totalModules || 1, isCompleted: true };
              }
              return c;
            });
            const sorted = [...updatedCourses].sort((a: any, b: any) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
            const nextCourse = sorted.find((c: any) => (c.progress || 0) < 100) || sorted[0] || null;
            localStorage.setItem('neuroPath_startedCourses', JSON.stringify(sorted));
            if (nextCourse?.id) localStorage.setItem('neuroPath_activeCourseId', nextCourse.id);
            return { startedCourses: sorted, activeCourse: nextCourse };
          });
        }
      }
    } catch (e) { console.log("Could not fetch lesson progress from backend"); }

    // 3. Fetch completed video IDs from user_stats
    try {
      const completedRes = await api.getDashboardStats(get().user?.email);
      if (completedRes && completedRes.completedVideoIds && completedRes.completedVideoIds.length > 0) {
        set((state: any) => {
          const ids = completedRes.completedVideoIds;
          const updatedCourses = state.startedCourses.map((c: any) => {
            if (ids.includes(c.id)) {
              return { ...c, progress: 100, completedModules: c.totalModules || 1, isCompleted: true };
            }
            return c;
          });
          const sorted = [...updatedCourses].sort((a: any, b: any) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
          const nextCourse = sorted.find((c: any) => (c.progress || 0) < 100) || sorted[0] || null;
          localStorage.setItem('neuroPath_startedCourses', JSON.stringify(sorted));
          if (nextCourse?.id) localStorage.setItem('neuroPath_activeCourseId', nextCourse.id);
          return { startedCourses: sorted, activeCourse: nextCourse };
        });
      }
    } catch (e) { console.log("Could not fetch completed videos from stats"); }

  } catch (e) {
    console.error("Failed to restore user data from backend:", e);
  }
};

export const useStore = create<AppState>((set, get) => ({
  currentScreen: 'login',
  setScreen: (screen) => set({ currentScreen: screen, navigatedFromResume: false }),

  isSidebarOpen: false,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  closeSidebar: () => set({ isSidebarOpen: false }),

  theme: THEMES.ADHD,
  pathVector: DEFAULT_PATH_VECTOR,

  initializePreferences: async () => {
    // Check session cookie first
    try {
      const authData = await api.checkSession();
      if (authData && authData.user) {
        // Only redirect if we're on login/signup (not if we're on results or other screens)
        const current = get().currentScreen;
        const stayOnCurrentScreen = current === 'results' || current === 'quiz' || current === 'welcome';
        const targetScreen = stayOnCurrentScreen ? current : (hasCompletedOnboarding(authData.user.pathVector) ? 'dashboard' : 'welcome');
        set({ user: authData.user, currentScreen: targetScreen });

        if (authData.user.neuroType && THEMES[authData.user.neuroType]) {
          set({ theme: THEMES[authData.user.neuroType] });
        }
        if (authData.user.pathVector) {
          set({ pathVector: authData.user.pathVector });
        }

        // Restore learning path, progress, and completed videos from backend
        await restoreUserDataFromBackend(set, get);
      }
    } catch (e: any) {
      if (e.message === 'PASSWORD_RESET_REQUIRED') {
        set({ currentScreen: 'reset-password' });
        return;
      }
      console.log("No valid session");
    }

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

    // Restore all persistent user data from localStorage
    const savedBookmarks = localStorage.getItem('neuroPath_bookmarks');
    if (savedBookmarks) {
      try { set({ bookmarks: JSON.parse(savedBookmarks) }); } catch (e) { }
    }
    const savedLessons = localStorage.getItem('neuroPath_savedLessons');
    if (savedLessons) {
      try { set({ savedLessons: JSON.parse(savedLessons) }); } catch (e) { }
    }
    const savedNotes = localStorage.getItem('neuroPath_lessonNotes');
    if (savedNotes) {
      try { set({ lessonNotes: JSON.parse(savedNotes) }); } catch (e) { }
    }
    const savedCourses = localStorage.getItem('neuroPath_startedCourses');
    if (savedCourses) {
      try {
        const courses = JSON.parse(savedCourses);
        const sorted = [...courses].sort((a: any, b: any) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
        const nextCourse = sorted.find((c: any) => (c.progress || 0) < 100) || sorted[0] || null;
        set({ startedCourses: sorted, activeCourse: nextCourse });
      } catch (e) { }
    }
    const savedJourneys = localStorage.getItem('neuroPath_recommendedJourneys');
    if (savedJourneys) {
      try { set({ recommendedJourneys: JSON.parse(savedJourneys) }); } catch (e) { }
    }
    const savedSubjects = localStorage.getItem('neuroPath_selectedSubjects');
    if (savedSubjects) {
      try { set({ selectedSubjects: JSON.parse(savedSubjects) }); } catch (e) { }
    }
    const savedComments = localStorage.getItem('neuroPath_extraLearningComments');
    if (savedComments) {
      try { set({ extraLearningComments: savedComments }); } catch (e) { }
    }
    const savedActiveCourseId = localStorage.getItem('neuroPath_activeCourseId');
    if (savedActiveCourseId) {
      set((state) => ({ activeCourse: state.startedCourses.find((course: any) => course.id === savedActiveCourseId) || state.activeCourse }));
    }
    const savedPresets = localStorage.getItem('neuroPath_presets');
    if (savedPresets) {
      try { set({ presets: JSON.parse(savedPresets) }); } catch (e) { }
    }
    const savedSessions = localStorage.getItem('neuroPath_sessions');
    if (savedSessions) {
      try { set({ sessionLogs: JSON.parse(savedSessions) }); } catch (e) { }
    }
    const savedProgress = localStorage.getItem('neuroPath_videoProgress');
    if (savedProgress) {
      try { set({ videoProgress: JSON.parse(savedProgress) }); } catch (e) { }
    }
  },

  setMode: (modeName) => {
    const theme = THEMES[modeName] || THEMES.General;
    set({ theme });
    localStorage.setItem('neuroPath_mode', modeName);
    const currentSettings = get().accessibilitySettings;
    let newSettings = { ...currentSettings, profile: modeName as any };

    // Apply neurotype-specific accessibility defaults
    // Reset to base first, then apply profile overrides
    newSettings.readableFont = false;
    newSettings.bigCursor = false;
    newSettings.stopAnimations = false;
    newSettings.noSurpriseMode = false;
    newSettings.highlightLinks = false;
    newSettings.highlightTitles = false;
    newSettings.lineHeight = 100;
    newSettings.letterSpacing = 100;
    newSettings.fontSize = 100;
    newSettings.contentScaling = 100;
    newSettings.sensoryIntensity = 0;
    newSettings.animationSpeed = 1;
    newSettings.brightness = 100;

    if (modeName === 'ADHD') {
      newSettings.highlightLinks = true;
      newSettings.highlightTitles = true;
      newSettings.sensoryIntensity = 3;
      newSettings.animationSpeed = 1.2;
    } else if (modeName === 'ASD') {
      newSettings.stopAnimations = true;
      newSettings.sensoryIntensity = 7;
      newSettings.noSurpriseMode = true;
      newSettings.animationSpeed = 0.5;
      newSettings.brightness = 90;
    } else if (modeName === 'Dyslexia') {
      newSettings.readableFont = true;
      newSettings.lineHeight = 160;
      newSettings.letterSpacing = 130;
      newSettings.fontSize = 110;
      newSettings.highlightTitles = true;
      newSettings.highlightLinks = true;
    } else if (modeName === 'Dyspraxia') {
      newSettings.bigCursor = true;
      newSettings.highlightLinks = true;
      newSettings.contentScaling = 110;
      newSettings.fontSize = 105;
    } else if (modeName === 'Dyscalculia') {
      newSettings.highlightTitles = true;
      newSettings.lineHeight = 140;
      newSettings.fontSize = 105;
      newSettings.contentScaling = 105;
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

    // Save locally
    localStorage.setItem('neuroPath_vector', JSON.stringify(newVector));
    // Persist securely on backend
    if (get().user) api.updatePathVector(newVector);

    // ===== NEUROTYPE-SPECIFIC ACCESSIBILITY SETTINGS =====
    const currentSettings = get().accessibilitySettings;
    let autoSettings = { ...currentSettings, profile: modeId as any };

    if (modeId === 'ADHD') {
      // ADHD: High contrast, focus aids, minimal distractions
      autoSettings.stopAnimations = false;
      autoSettings.highlightLinks = true;
      autoSettings.highlightTitles = true;
      autoSettings.sensoryIntensity = 3;
      autoSettings.noSurpriseMode = false;
      autoSettings.animationSpeed = 1.2;
    } else if (modeId === 'ASD') {
      // ASD: Calm, muted, predictable, low sensory load
      autoSettings.stopAnimations = true;
      autoSettings.sensoryIntensity = 7;
      autoSettings.noSurpriseMode = true;
      autoSettings.animationSpeed = 0.5;
      autoSettings.brightness = 90;
      autoSettings.highlightLinks = false;
      autoSettings.highlightTitles = false;
    } else if (modeId === 'Dyslexia') {
      // Dyslexia: Readable font, wider spacing, TTS enabled
      autoSettings.readableFont = true;
      autoSettings.lineHeight = 160;
      autoSettings.letterSpacing = 130;
      autoSettings.fontSize = 110;
      autoSettings.highlightTitles = true;
      autoSettings.highlightLinks = true;
    } else if (modeId === 'Dyspraxia') {
      // Dyspraxia: Big targets, simplified nav, big cursor
      autoSettings.bigCursor = true;
      autoSettings.highlightLinks = true;
      autoSettings.contentScaling = 110;
      autoSettings.fontSize = 105;
      autoSettings.bigTextMode = false;
    } else if (modeId === 'Dyscalculia') {
      // Dyscalculia: Visual aids, clear spacing, no number clutter
      autoSettings.highlightTitles = true;
      autoSettings.lineHeight = 140;
      autoSettings.fontSize = 105;
      autoSettings.contentScaling = 105;
    }
    // General: keep defaults

    set({ accessibilitySettings: autoSettings });
    localStorage.setItem('neuroPath_settings', JSON.stringify(autoSettings));
    get().saveNeuroType(modeId);
    localStorage.setItem('neuroPath_mode', modeId);
  },
  saveNeuroType: async (neuroType) => {
    const user = get().user;
    if (user) await api.updateNeuroType(neuroType);
  },

  mood: null,
  setMood: (mood) => {
    set({ mood });
    if (get().user) api.logMood(mood); // Secure logging
  },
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
  isCrisisModalOpen: false,
  setCrisisModalOpen: (isOpen) => set({ isCrisisModalOpen: isOpen }),
  hasSeenTour: false,
  completeTour: () => {
    set({ hasSeenTour: true });
    localStorage.setItem('neuroPath_tourCompleted', 'true');
  },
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
        if (get().user) api.updatePathVector(adaptedVec); // Sync update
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
  lastCompletionEvent: 0,
  disparityScore: 0.05,
  fairnessReason: "Balanced pacing for diverse neuro-groups.",
  fairnessHistory: [],
  reportUnfairness: async (feedback: string) => {
    await new Promise(resolve => setTimeout(resolve, 1500));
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
    const newScore = Math.max(0.01, get().disparityScore - 0.01);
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
      fairnessHistory: [log, ...state.fairnessHistory].slice(0, 5)
    }));
    localStorage.setItem('neuroPath_fairnessHistory', JSON.stringify(get().fairnessHistory));
    localStorage.setItem('neuroPath_vector', JSON.stringify(vector));
    if (get().user) api.updatePathVector(vector);
    get().showNotification("Fairness tweak applied & audited.", "success");
  },

  // --- Auth Section ---
  user: null,
  googleAccessToken: null,
  isLoading: false,
  error: null,

  requestMagicLink: async (email, name, role) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.requestMagicLink(email, name, role);
      set({ isLoading: false });
      return res.devToken;
    } catch (e: any) {
      set({ error: "Failed to send magic link", isLoading: false });
    }
  },

  verifyMagicLink: async (token) => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.verifyMagicLink(token);
      // Check if password reset required
      if (data.user.passwordResetRequired) {
        set({ currentScreen: 'reset-password', isLoading: false });
        return;
      }

      let storedTheme = THEMES.ADHD;
      if (data.user.neuroType && THEMES[data.user.neuroType]) {
        storedTheme = THEMES[data.user.neuroType];
      } else if (data.user.neuroType === 'General') {
        storedTheme = THEMES.General;
      }
      localStorage.setItem('neuroPath_mode', data.user.neuroType || 'General');

      // Determine destination: If pathVector missing (new account), go to welcome/quiz.
      const targetScreen = hasCompletedOnboarding(data.user.pathVector) ? 'dashboard' : 'welcome';

      set({
        user: data.user,
        currentScreen: targetScreen,
        isLoading: false,
        theme: storedTheme
      });
      if (data.user.pathVector) {
        set({ pathVector: data.user.pathVector });
      }

      // Restore learning path, courses, progress from backend
      await restoreUserDataFromBackend(set, get);

      const mood = get().mood;
      get().showNotification(`Welcome back, ${data.user.name}! ${mood ? 'We see you\'re feeling ' + mood : ''}`, 'success');
      get().fetchDashboardStats();
    } catch (e: any) {
      set({ error: "Invalid Link", isLoading: false });
      get().showNotification("Invalid Login Link", "error");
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

      const data = await api.googleAuth(googleUser.email, googleUser.name, googleUser.sub);

      // Check for reset requirement
      if (data.user.passwordResetRequired) {
        set({ currentScreen: 'reset-password', isLoading: false });
        return;
      }

      let storedTheme = THEMES.ADHD;
      if (data.user.neuroType && THEMES[data.user.neuroType]) {
        storedTheme = THEMES[data.user.neuroType];
      } else {
        storedTheme = THEMES.General;
      }

      // Determine destination: If pathVector missing (new account), go to welcome/quiz.
      const targetScreen = hasCompletedOnboarding(data.user.pathVector) ? 'dashboard' : 'welcome';

      set({
        user: data.user,
        currentScreen: targetScreen,
        isLoading: false,
        theme: storedTheme,
        googleAccessToken: accessToken
      });

      if (data.user.pathVector) {
        set({ pathVector: data.user.pathVector });
      }

      // Restore learning path, courses, progress from backend
      await restoreUserDataFromBackend(set, get);

      get().showNotification(`Welcome back, ${googleUser.name}!`, 'success');
      get().fetchDashboardStats();
    } catch (err: any) {
      console.error("Google login error:", err);
      const message = err?.message || "Google Login failed";
      set({ error: message, isLoading: false });
      get().showNotification(message, 'error');
    }
  },

  loginAnonymously: async (role = 'student') => {
    set({ isLoading: true, error: null });
    await new Promise(resolve => setTimeout(resolve, 800));

    const demoUser = {
      name: "Demo Student",
      email: "demo@neuropath.edu",
      role: role as any,
      neuroType: 'General',
      pathVector: DEFAULT_PATH_VECTOR // Simulate completed onboarding for demo
    };

    set({
      user: demoUser,
      currentScreen: 'dashboard',
      isLoading: false,
      theme: THEMES.General
    });

    get().showNotification(`Welcome back, ${demoUser.name}!`, 'success');
    get().fetchDashboardStats();
  },

  logout: async () => {
    await api.logout();
    // Only clear in-memory state — NOT localStorage.
    // User data persists in the backend (MongoDB) and will be restored on next login.
    // localStorage acts as a local cache and will be refreshed from backend on re-login.
    set({
      user: null, currentScreen: 'login', answers: {}, googleAccessToken: null,
      currentQuestionIndex: 0, error: null, isLogoutModalOpen: false, questions: [],
      theme: THEMES.ADHD, activeCourse: null, startedCourses: [], selectedSubjects: [],
      extraLearningComments: '', recommendedJourneys: [], accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS,
      isFocusTimerRunning: false, focusTimeRemaining: 0, savedLessons: [], lessonNotes: {},
      videoProgress: {}, mood: null, bookmarks: [], videosSinceLastQuiz: 0, isPopQuizOpen: false,
      sessionLogs: [], overloadHistory: [], presets: [], isDictating: false, lastCompletionEvent: 0,
      fairnessHistory: [], isCrisisModalOpen: false, hasSeenTour: false, isInsightModalOpen: false
    });
  },

  simulateCompromise: async () => {
    await api.simulateCompromise();
    set({ currentScreen: 'reset-password' });
    get().showNotification("Account Compromised! Password reset forced.", "error");
  },

  deleteAccount: async () => {
    try {
      await api.deleteAccount();
      await api.logout();

      set({
        user: null,
        currentScreen: 'signup',
        answers: {},
        googleAccessToken: null,
        currentQuestionIndex: 0,
        error: null,
        isLogoutModalOpen: false,
        questions: [],
        theme: THEMES.General,
        activeCourse: null,
        startedCourses: [],
        selectedSubjects: [],
        extraLearningComments: '',
        accessibilitySettings: DEFAULT_ACCESSIBILITY_SETTINGS,
        isFocusTimerRunning: false,
        focusTimeRemaining: 0,
        savedLessons: [],
        recommendedJourneys: [],
        lessonNotes: {},
        videoProgress: {},
        mood: null,
        bookmarks: [],
        videosSinceLastQuiz: 0,
        isPopQuizOpen: false,
        sessionLogs: [],
        overloadHistory: [],
        presets: [],
        isDictating: false,
        lastCompletionEvent: 0,
        fairnessHistory: [],
        isCrisisModalOpen: false,
        hasSeenTour: false,
        isInsightModalOpen: false,
        pathVector: DEFAULT_PATH_VECTOR
      });

      localStorage.removeItem('neuroPath_mode');
      localStorage.removeItem('neuroPath_settings');
      localStorage.removeItem('neuroPath_bookmarks');
      localStorage.removeItem('neuroPath_presets');
      localStorage.removeItem('neuroPath_overloadHistory');
      localStorage.removeItem('neuroPath_fairnessHistory');
      localStorage.removeItem('neuroPath_tourCompleted');
      localStorage.removeItem('neuroPath_vector');
      localStorage.removeItem('neuroPath_savedLessons');
      localStorage.removeItem('neuroPath_lessonNotes');
      localStorage.removeItem('neuroPath_startedCourses');
      localStorage.removeItem('neuroPath_recommendedJourneys');
      localStorage.removeItem('neuroPath_selectedSubjects');
      localStorage.removeItem('neuroPath_extraLearningComments');
      localStorage.removeItem('neuroPath_activeCourseId');
      localStorage.removeItem('neuroPath_videoProgress');
      localStorage.removeItem('neuroPath_completedVideoIds');
      localStorage.removeItem('neuroPath_sessions');
      localStorage.removeItem('neuroPath_chatSessions');
      localStorage.removeItem('neuroPath_currentChatMessages');
      localStorage.removeItem('neuroPath_currentChatSessionId');
      sessionStorage.removeItem('neuroPath_crisisShown');

      get().showNotification("Account successfully deleted.", "success");
    } catch (e) {
      get().showNotification("Failed to delete account.", "error");
    }
  },

  // ... (Rest of store methods)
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

      const NEUROTYPE_DAILY_GOALS: Record<string, { min: number; max: number }> = {
        ADHD: { min: 2, max: 4 },
        ASD: { min: 2, max: 3 },
        Dyslexia: { min: 1, max: 3 },
        Dyspraxia: { min: 1, max: 3 },
        Dyscalculia: { min: 1, max: 3 },
        General: { min: 2, max: 5 },
      };

      const neuroType = user.neuroType || 'General';
      const goalRange = NEUROTYPE_DAILY_GOALS[neuroType] || NEUROTYPE_DAILY_GOALS.General;
      const savedGoal = stats.dailyGoalTarget || (goalRange.min + Math.floor(Math.random() * (goalRange.max - goalRange.min + 1)));

      set((state) => ({
        dashboardStats: {
          ...stats,
          dailyGoalTarget: savedGoal,
          dailyGoalCurrent: stats.dailyGoalCurrent || 0,
          focusGoalMinutes: state.dashboardStats.focusGoalMinutes,
          focusTimeToday: stats.focusTimeToday || state.dashboardStats.focusTimeToday,
          favoriteTopics: stats.favoriteTopics || ['Mathematics', 'Science']
        },
        achievements: stats.achievements || state.achievements,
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
  recommendedJourneys: [],
  lessonSearchQuery: '',
  navigatedFromResume: false,
  acknowledgeResumeNavigation: () => set({ navigatedFromResume: false }),
  setLessonSearchQuery: (query) => set({ lessonSearchQuery: query }),
  updateLearningPreferences: (subjects, comments) => {
    localStorage.setItem('neuroPath_selectedSubjects', JSON.stringify(subjects));
    localStorage.setItem('neuroPath_extraLearningComments', comments);
    set({ selectedSubjects: subjects, extraLearningComments: comments });
  },
  generateLearningPathFromPreferences: async (subjects, comments) => {
    set({ selectedSubjects: subjects, extraLearningComments: comments, isLoading: true });
    try {
      const data = await api.generateLearningPath(subjects, comments);
      const lessons = (data.lessons || []).map((lesson: any, index: number) => ({ ...lesson, orderIndex: lesson.orderIndex ?? index }));
      const nextCourse = lessons.find((lesson: any) => (lesson.progress || 0) < 100) || lessons[0] || null;
      localStorage.setItem('neuroPath_startedCourses', JSON.stringify(lessons));
      localStorage.setItem('neuroPath_recommendedJourneys', JSON.stringify(data.recommendedJourneys || []));
      localStorage.setItem('neuroPath_selectedSubjects', JSON.stringify(data.selectedFocus || subjects));
      localStorage.setItem('neuroPath_extraLearningComments', comments);
      if (nextCourse?.id) localStorage.setItem('neuroPath_activeCourseId', nextCourse.id);
      set({
        startedCourses: lessons,
        activeCourse: nextCourse,
        recommendedJourneys: data.recommendedJourneys || [],
        selectedSubjects: data.selectedFocus || subjects,
        extraLearningComments: comments,
        currentScreen: 'learning-path',
        isLoading: false,
      });
      get().showNotification('Learning path generated successfully', 'success');
    } catch (err: any) {
      set({ isLoading: false });
      get().showNotification(err?.message || 'Failed to generate learning path', 'error');
    }
  },
  resetLearningProfile: async () => {
    try { await api.resetProfile(); } catch { }
    localStorage.removeItem('neuroPath_startedCourses');
    localStorage.removeItem('neuroPath_recommendedJourneys');
    localStorage.removeItem('neuroPath_selectedSubjects');
    localStorage.removeItem('neuroPath_extraLearningComments');
    localStorage.removeItem('neuroPath_activeCourseId');
    localStorage.removeItem('neuroPath_currentLesson');
    set({
      selectedSubjects: [],
      extraLearningComments: '',
      recommendedJourneys: [],
      startedCourses: [],
      activeCourse: null,
      currentScreen: 'quiz'
    });
    get().showNotification('Learning profile reset. Please retake the quiz.', 'success');
  },
  startCourse: (course) => set((state) => {
    const exists = state.startedCourses.find(c => c.id === course.id);
    const merged = { ...course, orderIndex: course.orderIndex ?? state.startedCourses.length };
    const newStartedCourses = exists
      ? state.startedCourses.map(c => c.id === course.id ? { ...c, ...merged } : c).sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999))
      : [...state.startedCourses, merged].sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
    localStorage.setItem('neuroPath_startedCourses', JSON.stringify(newStartedCourses));
    localStorage.setItem('neuroPath_activeCourseId', merged.id);
    return {
      activeCourse: merged, startedCourses: newStartedCourses,
      dashboardStats: { ...state.dashboardStats, activeModules: !exists ? state.dashboardStats.activeModules + 1 : state.dashboardStats.activeModules }
    };
  }),
  addToPath: (course) => set((state) => {
    const exists = state.startedCourses.find(c => c.id === course.id);
    const merged = { ...course, orderIndex: course.orderIndex ?? state.startedCourses.length };
    const newStartedCourses = exists
      ? state.startedCourses.map(c => c.id === course.id ? { ...c, ...merged } : c).sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999))
      : [...state.startedCourses, merged].sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
    localStorage.setItem('neuroPath_startedCourses', JSON.stringify(newStartedCourses));
    localStorage.setItem('neuroPath_activeCourseId', (state.activeCourse || merged).id);
    return {
      startedCourses: newStartedCourses,
      activeCourse: state.activeCourse || merged,
      dashboardStats: { ...state.dashboardStats, activeModules: !exists ? state.dashboardStats.activeModules + 1 : state.dashboardStats.activeModules }
    };
  }),
  resumeCourse: (courseId) => set((state) => {
    const sorted = [...state.startedCourses].sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
    const requested = sorted.find(c => c.id === courseId);
    const course = requested || sorted.find(c => c.progress < 100) || sorted[0];
    if (course?.id) localStorage.setItem('neuroPath_activeCourseId', course.id);
    return course ? { activeCourse: course, currentScreen: 'my-lessons', navigatedFromResume: false } : {};
  }),
  savedLessons: [],
  toggleSavedLesson: (lesson) => set((state) => {
    const exists = state.savedLessons.find(l => l.id === lesson.id);
    let newSaved;
    if (exists) {
      state.showNotification("Removed from library", "info");
      newSaved = state.savedLessons.filter(l => l.id !== lesson.id);
    } else {
      state.showNotification("Saved to library", "success");
      newSaved = [...state.savedLessons, lesson];
    }
    localStorage.setItem('neuroPath_savedLessons', JSON.stringify(newSaved));
    return { savedLessons: newSaved };
  }),
  bookmarks: [],
  toggleBookmark: (lessonId, lesson) => set((state) => {
    const exists = state.bookmarks.includes(lessonId);
    const newBookmarks = exists
      ? state.bookmarks.filter(id => id !== lessonId)
      : [...state.bookmarks, lessonId];
    let newSavedLessons = state.savedLessons;
    if (!exists && lesson && !state.savedLessons.find(l => l.id === lessonId)) {
      newSavedLessons = [...state.savedLessons, lesson];
      localStorage.setItem('neuroPath_savedLessons', JSON.stringify(newSavedLessons));
    }
    localStorage.setItem('neuroPath_bookmarks', JSON.stringify(newBookmarks));
    state.showNotification(exists ? "Bookmark removed" : "Bookmark added", "info");
    return { bookmarks: newBookmarks, savedLessons: newSavedLessons };
  }),
  lessonNotes: {},
  updateLessonNote: (videoId, note) => set((state) => {
    const newNotes = { ...state.lessonNotes, [videoId]: note };
    localStorage.setItem('neuroPath_lessonNotes', JSON.stringify(newNotes));
    return { lessonNotes: newNotes };
  }),
  videoProgress: {},
  updateVideoProgress: (videoId, seconds) => set(state => {
    const newProgress = { ...state.videoProgress, [videoId]: seconds };
    localStorage.setItem('neuroPath_videoProgress', JSON.stringify(newProgress));
    return { videoProgress: newProgress };
  }),
  playlists: [{ id: '1', name: 'My Favorites', videoIds: [] }],
  createPlaylist: (name, videoIds = []) => set(state => ({
    playlists: [...state.playlists, { id: Date.now().toString(), name, videoIds }]
  })),
  addToPlaylist: (playlistId, videoId) => set(state => ({
    playlists: state.playlists.map(p => p.id === playlistId ? { ...p, videoIds: [...p.videoIds, videoId] } : p)
  })),
  completeLesson: (videoId) => set((state) => {
    state.adaptDifficulty('pass');
    if (state.user) {
      const title = state.startedCourses.find(c => c.id === videoId)?.title || state.activeCourse?.title || '';
      api.trackLessonCompletion(videoId, title).catch(console.error);
    }
    const updatedStarted = state.startedCourses
      .map(c => c.id === videoId ? { ...c, completedModules: c.totalModules, progress: 100, isCompleted: true } : c)
      .sort((a, b) => (a.orderIndex ?? 999) - (b.orderIndex ?? 999));
    const nextCourse = updatedStarted.find(c => (c.progress || 0) < 100) || null;
    localStorage.setItem('neuroPath_startedCourses', JSON.stringify(updatedStarted));
    if (nextCourse?.id) localStorage.setItem('neuroPath_activeCourseId', nextCourse.id);
    else localStorage.removeItem('neuroPath_activeCourseId');
    state.showNotification(nextCourse ? 'Lesson completed. Next lesson is ready.' : 'Lesson marked as complete! +1 to Daily Goal', 'success');
    const newDaily = state.dashboardStats.dailyGoalCurrent + 1;
    if (newDaily === state.dashboardStats.dailyGoalTarget) {
      setTimeout(() => state.showNotification('🎉 Daily Goal Reached!', 'success'), 1000);
    }
    state.triggerConfetti();
    const newVideoCount = state.videosSinceLastQuiz + 1;
    const triggerQuiz = newVideoCount >= 3;
    return {
      startedCourses: updatedStarted,
      activeCourse: nextCourse,
      dashboardStats: {
        ...state.dashboardStats,
        completedTasks: state.dashboardStats.completedTasks + 1,
        dailyGoalCurrent: newDaily
      },
      videosSinceLastQuiz: triggerQuiz ? 3 : newVideoCount,
      isPopQuizOpen: triggerQuiz,
      lastCompletionEvent: Date.now()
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
      // Support both string IDs (MongoDB ObjectId) and numeric IDs
      const question = questions.find(q => String(q.id) === String(qIdStr));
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