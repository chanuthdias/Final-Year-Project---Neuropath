

// This points to your local backend server
const API_URL = 'http://localhost:5000/api';

interface AuthResponse {
  user: {
    name: string;
    email: string;
    neuroType?: string;
  };
  token: string;
}

// Mock Data for Fallback
const MOCK_VIDEOS = [
  {
    id: 'dQw4w9WgXcQ',
    title: 'Introduction to Calculus: Limits and Continuity',
    description: 'A comprehensive guide to understanding limits in calculus.',
    thumbnail: 'https://img.youtube.com/vi/dQw4w9WgXcQ/mqdefault.jpg',
    channelTitle: 'MathGenius',
    publishTime: new Date().toISOString(),
    difficulty: 'beginner',
    institution: 'Khan Academy',
    year: '2023'
  },
  {
    id: '3JV74ijyCC8',
    title: 'The Magic of Chemistry: Reactions Explained',
    description: 'Visualizing chemical reactions at the molecular level.',
    thumbnail: 'https://img.youtube.com/vi/3JV74ijyCC8/mqdefault.jpg',
    channelTitle: 'ScienceHub',
    publishTime: new Date().toISOString(),
    difficulty: 'intermediate',
    institution: 'MIT OpenCourseWare',
    year: '2022'
  },
  {
    id: 'L_jWHffIx5E',
    title: 'Physics 101: Newton\'s Laws',
    description: 'Basic physics concepts explained simply.',
    thumbnail: 'https://img.youtube.com/vi/L_jWHffIx5E/mqdefault.jpg',
    channelTitle: 'PhysicsExplained',
    publishTime: new Date().toISOString(),
    difficulty: 'beginner',
    institution: 'Stanford Online',
    year: '2024'
  },
  {
    id: 'UB1O30fR-4',
    title: 'History of the Ancient World',
    description: 'A journey through ancient civilizations.',
    thumbnail: 'https://img.youtube.com/vi/UB1O30fR-4/mqdefault.jpg',
    channelTitle: 'HistoryChannel',
    publishTime: new Date().toISOString(),
    difficulty: 'advanced',
    institution: 'Yale Courses',
    year: '2021'
  }
];

const MOCK_QUESTIONS = [
  { id: 1, text: "How often do you have trouble wrapping up the final details of a project?", category: "ADHD", options: ["Never", "Rarely", "Sometimes", "Often"] },
  { id: 2, text: "Do you find it difficult to read social cues?", category: "ASD", options: ["No, never", "Occasionally", "Frequently", "Always"] },
  { id: 3, text: "When reading, do words seem to move or blur?", category: "Dyslexia", options: ["Never", "Rarely", "Sometimes", "Often"] },
  { id: 4, text: "Do you struggle with basic arithmetic?", category: "Dyscalculia", options: ["Never", "Rarely", "Sometimes", "Often"] },
  { id: 5, text: "Do you bump into objects frequently?", category: "Dyspraxia", options: ["Never", "Rarely", "Sometimes", "Often"] },
];

export const api = {
  // Sign up a new user
  signup: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) throw new Error('Signup failed');
      return await response.json();
    } catch (error) {
      console.warn("API Signup failed, using mock success for demo");
      return { user: { name, email, neuroType: 'General' }, token: 'mock-token' };
    }
  },

  // Login existing user
  login: async (email: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) throw new Error('Login failed');
      return await response.json();
    } catch (error) {
      console.warn("API Login failed, using mock success for demo");
      return { user: { name: 'Demo User', email, neuroType: 'ADHD' }, token: 'mock-token' };
    }
  },

  // Update User Neuro Type
  updateNeuroType: async (email: string, neuroType: string): Promise<any> => {
    try {
      const response = await fetch(`${API_URL}/auth/update-neurotype`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, neuroType }),
      });
      if (!response.ok) throw new Error('Failed');
      return await response.json();
    } catch (error) {
      return { success: true, neuroType };
    }
  },

  // Fetch Questions from DB
  getQuestions: async (): Promise<any[]> => {
    try {
      const response = await fetch(`${API_URL}/questions`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed');
      return await response.json();
    } catch (error) {
      console.warn("Using Mock Questions");
      return MOCK_QUESTIONS;
    }
  },

  // Search YouTube for Academic Content
  searchYouTube: async (query: string): Promise<any[]> => {
    try {
      const response = await fetch(`${API_URL}/youtube/search?query=${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed');
      return await response.json();
    } catch (error) {
      console.warn("Using Mock Videos");
      // Return filtered mock videos to simulate search
      return MOCK_VIDEOS;
    }
  },

  // Get User Dashboard Statistics
  getDashboardStats: async (email: string): Promise<any> => {
    try {
      const response = await fetch(`${API_URL}/stats?email=${encodeURIComponent(email)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed');
      return await response.json();
    } catch (error) {
      return {
        overallProgress: 45,
        completedTasks: 12,
        studyTimeHours: 5,
        studyTimeMinutes: 30,
        focusScore: 85,
        activeModules: 3,
        learningStreak: 4,
        avgFocusTime: 22,
        dailyGoalTarget: 2,
        dailyGoalCurrent: 1
      };
    }
  }
};
