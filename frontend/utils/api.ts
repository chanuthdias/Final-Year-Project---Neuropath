// frontend/utils/api.ts

const API_URL = 'http://localhost:5000/api';

interface UserShape {
  name: string;
  email: string;
  neuroType?: string;
  role?: 'student' | 'parent' | 'teacher' | 'admin';
  pathVector?: any;
  passwordResetRequired?: boolean;
}

interface AuthResponse {
  user: UserShape;
}

async function parseJsonResponse(response: Response) {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.detail?.message ||
      data?.detail ||
      data?.message ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

function normalizeAuthResponse(data: any): AuthResponse {
  if (data?.user) {
    return { user: data.user };
  }

  return {
    user: {
      name: data?.name ?? '',
      email: data?.email ?? '',
      neuroType: data?.neuroType,
      role: data?.role,
      pathVector: data?.pathVector,
      passwordResetRequired: data?.passwordResetRequired ?? false,
    },
  };
}

export const api = {
  // Request Magic Link (Login/Signup Init)
  requestMagicLink: async (
    email: string,
    name?: string,
    role?: string
  ): Promise<{ success: boolean; message: string; devToken?: string }> => {
    const response = await fetch(`${API_URL}/auth/magic-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, role }),
    });

    return await parseJsonResponse(response);
  },

  // Verify Magic Link (Exchange for Cookie)
  verifyMagicLink: async (token: string): Promise<AuthResponse> => {
    const response = await fetch(`${API_URL}/auth/verify-magic`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ token }),
    });

    const data = await parseJsonResponse(response);
    return normalizeAuthResponse(data);
  },

  // Check Session (On App Load)
  checkSession: async (): Promise<AuthResponse | null> => {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    if (response.status === 403) {
      const data = await response.json().catch(() => null);
      if (data?.code === 'PASSWORD_RESET_REQUIRED') {
        throw new Error('PASSWORD_RESET_REQUIRED');
      }
    }

    if (response.status === 401) {
      return null;
    }

    const data = await parseJsonResponse(response);
    return normalizeAuthResponse(data);
  },

  // Google Auth Backend Exchange
  googleAuth: async (
    email: string,
    name: string,
    googleId: string
  ): Promise<AuthResponse> => {
    const response = await fetch(`${API_URL}/auth/google-auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ email, name, googleId }),
    });

    const data = await parseJsonResponse(response);
    return normalizeAuthResponse(data);
  },

  logout: async () => {
    const response = await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });

    return await parseJsonResponse(response);
  },

  // --- SECURITY FEATURES ---

  // Trigger Account Compromise (Simulation)
  simulateCompromise: async () => {
    const response = await fetch(`${API_URL}/auth/simulate-compromise`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    return await parseJsonResponse(response);
  },

  // Trigger Global Key Rotation (Simulation)
  rotateGlobalKeys: async () => {
    const response = await fetch(`${API_URL}/auth/rotate-global-keys`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    return await parseJsonResponse(response);
  },

  // Reset Password (Remediation)
  resetPassword: async (newPassword: string) => {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ newPassword }),
    });

    return await parseJsonResponse(response);
  },

  // Delete Account
  deleteAccount: async () => {
    const response = await fetch(`${API_URL}/auth/delete-account`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    return await parseJsonResponse(response);
  },

  // Update User Neuro Type (Encrypted on Server)
  updateNeuroType: async (neuroType: string): Promise<any> => {
    const response = await fetch(`${API_URL}/auth/update-neurotype`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ neuroType }),
    });

    return await parseJsonResponse(response);
  },

  // Update Path Vector (Encrypted & Hashed for Logs on Server)
  updatePathVector: async (pathVector: any): Promise<any> => {
    const response = await fetch(`${API_URL}/auth/update-path-vector`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ pathVector }),
    });

    return await parseJsonResponse(response);
  },

  // Log Mood (Encrypted on Server)
  logMood: async (mood: string): Promise<any> => {
    const response = await fetch(`${API_URL}/auth/log-mood`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ mood }),
    });

    return await parseJsonResponse(response);
  },

  // Fetch Questions from DB
  getQuestions: async (): Promise<any[]> => {
    const response = await fetch(`${API_URL}/questions`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    return await parseJsonResponse(response);
  },

  // Submit Quiz to Generate Path
  submitQuiz: async (answers: number[]): Promise<any> => {
    const response = await fetch(`${API_URL}/quiz/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ answers }),
    });

    return await parseJsonResponse(response);
  },

  // Search YouTube for Academic Content
  searchYouTube: async (query: string): Promise<any[]> => {
    const response = await fetch(
      `${API_URL}/youtube/search?query=${encodeURIComponent(query)}`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      }
    );

    return await parseJsonResponse(response);
  },

  // Get User Dashboard Statistics
  getDashboardStats: async (email: string): Promise<any> => {
    const response = await fetch(
      `${API_URL}/stats?email=${encodeURIComponent(email)}`,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      }
    );

    return await parseJsonResponse(response);
  },
};