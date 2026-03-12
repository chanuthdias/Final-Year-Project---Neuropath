
// This points to your local backend server
const API_URL = 'http://localhost:5000/api';

interface AuthResponse {
  user: {
    name: string;
    email: string;
    neuroType?: string;
    role?: 'student' | 'parent' | 'teacher' | 'admin';
    pathVector?: any;
    passwordResetRequired?: boolean;
  };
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
];

const MOCK_QUESTIONS = [
  { id: 1, text: "How often do you have trouble wrapping up the final details of a project?", category: "ADHD", options: ["Never", "Rarely", "Sometimes", "Often"] },
  { id: 2, text: "Do you find it difficult to read social cues?", category: "ASD", options: ["No, never", "Occasionally", "Frequently", "Always"] },
  { id: 3, text: "When reading, do words seem to move or blur?", category: "Dyslexia", options: ["Never", "Rarely", "Sometimes", "Often"] },
  { id: 4, text: "Do you struggle with basic arithmetic?", category: "Dyscalculia", options: ["Never", "Rarely", "Sometimes", "Often"] },
  { id: 5, text: "Do you bump into objects frequently?", category: "Dyspraxia", options: ["Never", "Rarely", "Sometimes", "Often"] },
];

export const api = {
  // Request Magic Link (Login/Signup Init)
  requestMagicLink: async (email: string, name?: string, role?: string): Promise<{ success: boolean, message: string, devToken?: string }> => {
    try {
      const response = await fetch(`${API_URL}/auth/magic-login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, role }),
      });
      return await response.json();
    } catch (error) {
      // Mock fallback
      return { success: true, message: "(Mock) Magic link sent!", devToken: "mock-token-123" };
    }
  },

  // Verify Magic Link (Exchange for Cookie)
  verifyMagicLink: async (token: string): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/verify-magic`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Important for HttpOnly cookies
        body: JSON.stringify({ token }),
      });
      if (!response.ok) throw new Error('Verification failed');
      return await response.json();
    } catch (error) {
      // Mock fallback
      return { user: { name: "Demo User", email: "demo@neuropath.edu", role: 'student', neuroType: 'General' } };
    }
  },

  // Check Session (On App Load)
  checkSession: async (): Promise<AuthResponse | null> => {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
      });

      if (response.status === 403) {
        const data = await response.json();
        if (data.code === 'PASSWORD_RESET_REQUIRED') {
          // Throwing a specific error that the UI Store can catch to redirect
          throw new Error('PASSWORD_RESET_REQUIRED');
        }
      }

      if (!response.ok) return null;
      return await response.json();
    } catch (error: any) {
      if (error.message === 'PASSWORD_RESET_REQUIRED') throw error;
      return null;
    }
  },

  // Google Auth Backend Exchange
  googleAuth: async (email: string, name: string, googleId: string): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/google-auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, name, googleId })
      });
      return await response.json();
    } catch (error) {
      return { user: { name, email, role: 'student', neuroType: 'General' } };
    }
  },

  logout: async () => {
    try {
      await fetch(`${API_URL}/auth/logout`, { method: 'POST', credentials: 'include' });
    } catch (e) { }
  },

  // --- SECURITY FEATURES ---

  // Trigger Account Compromise (Simulation)
  simulateCompromise: async () => {
    const response = await fetch(`${API_URL}/auth/simulate-compromise`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include'
    });
    return await response.json();
  },

  // Trigger Global Key Rotation (Simulation)
  rotateGlobalKeys: async () => {
    const response = await fetch(`${API_URL}/auth/rotate-global-keys`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include'
    });
    return await response.json();
  },

  // Reset Password (Remediation)
  resetPassword: async (newPassword: string) => {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ newPassword })
    });
    if (!response.ok) throw new Error("Reset failed");
    return await response.json();
  },

  // Delete Account
  deleteAccount: async () => {
    const response = await fetch(`${API_URL}/auth/delete-account`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include'
    });
    if (!response.ok) throw new Error("Delete failed");
    return await response.json();
  },

  // Update User Neuro Type (Encrypted on Server)
  updateNeuroType: async (neuroType: string): Promise<any> => {
    try {
      const response = await fetch(`${API_URL}/auth/update-neurotype`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ neuroType }),
      });
      if (!response.ok) throw new Error('Failed');
      return await response.json();
    } catch (error) {
      return { success: true, neuroType };
    }
  },

  // Update Path Vector (Encrypted & Hashed for Logs on Server)
  updatePathVector: async (pathVector: any): Promise<any> => {
    try {
      const response = await fetch(`${API_URL}/auth/update-path-vector`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ pathVector }),
      });
      return await response.json();
    } catch (error) {
      return { success: false };
    }
  },

  // Log Mood (Encrypted on Server)
  logMood: async (mood: string): Promise<any> => {
    try {
      await fetch(`${API_URL}/auth/log-mood`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ mood }),
      });
    } catch (error) {
      // Silent fail allowed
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
      return MOCK_VIDEOS;
    }
  },

  // Get User Dashboard Statistics
  getDashboardStats: async (email: string): Promise<any> => {
    try {
      const response = await fetch(`${API_URL}/stats?email=${encodeURIComponent(email)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include'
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
