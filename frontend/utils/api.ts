// frontend/utils/api.ts
// UPDATED: Added adaptive quiz endpoints, removed unnecessary code

const API_URL = '/api';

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
    const message = data?.detail?.message || data?.detail || data?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data;
}

function normalizeAuthResponse(data: any): AuthResponse {
  if (data?.user) return { user: data.user };
  return {
    user: {
      name: data?.name ?? '', email: data?.email ?? '',
      neuroType: data?.neuroType, role: data?.role,
      pathVector: data?.pathVector, passwordResetRequired: data?.passwordResetRequired ?? false,
    },
  };
}

export const api = {
  // ===== AUTH =====
  requestMagicLink: async (email: string, name?: string, role?: string) => {
    const response = await fetch(`${API_URL}/auth/magic-login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name, role }),
    });
    return await parseJsonResponse(response);
  },

  verifyMagicLink: async (token: string): Promise<AuthResponse> => {
    const response = await fetch(`${API_URL}/auth/verify-magic`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ token }),
    });
    return normalizeAuthResponse(await parseJsonResponse(response));
  },

  checkSession: async (): Promise<AuthResponse | null> => {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    if (response.status === 403) {
      const data = await response.json().catch(() => null);
      if (data?.code === 'PASSWORD_RESET_REQUIRED') throw new Error('PASSWORD_RESET_REQUIRED');
    }
    if (response.status === 401) return null;
    return normalizeAuthResponse(await parseJsonResponse(response));
  },

  googleAuth: async (email: string, name: string, googleId: string): Promise<AuthResponse> => {
    const response = await fetch(`${API_URL}/auth/google-auth`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ email, name, googleId }),
    });
    return normalizeAuthResponse(await parseJsonResponse(response));
  },

  logout: async () => {
    const response = await fetch(`${API_URL}/auth/logout`, { method: 'POST', credentials: 'include' });
    return await parseJsonResponse(response);
  },

  simulateCompromise: async () => {
    const response = await fetch(`${API_URL}/auth/simulate-compromise`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  resetPassword: async (newPassword: string) => {
    const response = await fetch(`${API_URL}/auth/reset-password`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ newPassword }),
    });
    return await parseJsonResponse(response);
  },

  deleteAccount: async () => {
    const response = await fetch(`${API_URL}/auth/delete-account`, {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  updateNeuroType: async (neuroType: string) => {
    const response = await fetch(`${API_URL}/auth/update-neurotype`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ neuroType }),
    });
    return await parseJsonResponse(response);
  },

  updatePathVector: async (pathVector: any) => {
    const response = await fetch(`${API_URL}/auth/update-path-vector`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ pathVector }),
    });
    return await parseJsonResponse(response);
  },

  logMood: async (mood: string) => {
    const response = await fetch(`${API_URL}/auth/log-mood`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ mood }),
    });
    return await parseJsonResponse(response);
  },

  // ===== QUESTIONS (from MongoDB Cloud) =====
  getQuestions: async (count: number = 30): Promise<any[]> => {
    const response = await fetch(`${API_URL}/questions?count=${count}`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  // Adaptive next-batch selection using ML engine
  getNextBatch: async (answeredIds: string[], engineState: any, batchSize: number = 5): Promise<any> => {
    const response = await fetch(`${API_URL}/questions/next-batch`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ answeredIds, engineState, batchSize }),
    });
    return await parseJsonResponse(response);
  },

  // ===== QUIZ =====
  submitQuiz: async (answers: (number | null)[], engineState?: any): Promise<any> => {
    const response = await fetch(`${API_URL}/quiz/submit`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ answers, engine_state: engineState }),
    });
    return await parseJsonResponse(response);
  },

  // Submit a batch of 5 answers (adaptive flow)
  submitBatch: async (answers: any[], engineState: any): Promise<any> => {
    const response = await fetch(`${API_URL}/quiz/submit-batch`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ answers, engineState }),
    });
    return await parseJsonResponse(response);
  },

  // ===== YOUTUBE =====
  searchYouTube: async (query: string, neuroType?: string): Promise<any[]> => {
    const params = new URLSearchParams({ query });
    if (neuroType) params.append('neuro_type', neuroType);
    const response = await fetch(`${API_URL}/youtube/search?${params.toString()}`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },



  // ===== LEARNING PATH =====
  generateLearningPath: async (subjects: string[], comments: string): Promise<any> => {
    const response = await fetch(`${API_URL}/learning-path/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ subjects, comments }),
    });
    return await parseJsonResponse(response);
  },

  getCurrentLearningPath: async (): Promise<any> => {
    const response = await fetch(`${API_URL}/learning-path/current`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },



  getLessonProgress: async (lessonId: string): Promise<any> => {
    const response = await fetch(`${API_URL}/learning-path/lesson-progress/${encodeURIComponent(lessonId)}`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  saveLessonProgress: async (lessonId: string, currentSeconds: number, durationSeconds: number, completed: boolean = false): Promise<any> => {
    const response = await fetch(`${API_URL}/learning-path/lesson-progress/${encodeURIComponent(lessonId)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ currentSeconds, durationSeconds, completed }),
    });
    return await parseJsonResponse(response);
  },

  getLessonTranscript: async (payload: { lessonId: string; title: string; description?: string; channelTitle?: string; durationSeconds?: number; duration?: string; }): Promise<any> => {
    const params = new URLSearchParams({
      title: payload.title,
      description: payload.description || '',
      channel_title: payload.channelTitle || '',
      duration_seconds: String(payload.durationSeconds || 0),
      duration: payload.duration || '',
    });
    const response = await fetch(`${API_URL}/learning-path/lesson-transcript/${encodeURIComponent(payload.lessonId)}?${params.toString()}`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  generateLessonQuiz: async (payload: { lessonId: string; title: string; description?: string; durationSeconds?: number; transcript?: { time: string; text: string }[]; }): Promise<any> => {
    const response = await fetch(`${API_URL}/learning-path/lesson-quiz`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify(payload),
    });
    return await parseJsonResponse(response);
  },

  // ===== STATS =====
  getDashboardStats: async (email: string): Promise<any> => {
    const response = await fetch(`${API_URL}/stats?email=${encodeURIComponent(email)}`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  trackLessonCompletion: async (videoId: string, videoTitle: string): Promise<any> => {
    const response = await fetch(`${API_URL}/stats/complete-lesson`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ videoId, videoTitle }),
    });
    return await parseJsonResponse(response);
  },

  logFocusSession: async (minutes: number): Promise<any> => {
    const response = await fetch(`${API_URL}/stats/log-focus`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ minutes }),
    });
    return await parseJsonResponse(response);
  },

  // ===== CHAT =====
  getChatHistory: async (): Promise<any[]> => {
    const response = await fetch(`${API_URL}/chat/history`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  saveChatSession: async (sessionId: string | null, messages: any[], title: string): Promise<any> => {
    const response = await fetch(`${API_URL}/chat/history`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ sessionId, messages, title }),
    });
    return await parseJsonResponse(response);
  },

  deleteChatSession: async (sessionId: string): Promise<any> => {
    const response = await fetch(`${API_URL}/chat/history/${sessionId}`, {
      method: 'DELETE', credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  // ===== REPORTS =====
  getProgressReport: async (email?: string): Promise<any> => {
    const url = email ? `${API_URL}/reports/progress?email=${encodeURIComponent(email)}` : `${API_URL}/reports/progress`;
    const response = await fetch(url, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  // ===== PEER CHAT =====
  getPeerMessages: async (space: string): Promise<any[]> => {
    const response = await fetch(`${API_URL}/peer-chat/messages/${encodeURIComponent(space)}`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  sendPeerMessage: async (space: string, text: string, tags?: string[]): Promise<any> => {
    const response = await fetch(`${API_URL}/peer-chat/messages/${encodeURIComponent(space)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      credentials: 'include', body: JSON.stringify({ text, tags: tags || [] }),
    });
    return await parseJsonResponse(response);
  },

  // ===== NOTIFICATIONS =====
  getNotifications: async (): Promise<any[]> => {
    const response = await fetch(`${API_URL}/notifications`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  markNotificationRead: async (id: string): Promise<any> => {
    const response = await fetch(`${API_URL}/notifications/mark-read/${id}`, { method: 'POST', credentials: 'include' });
    return await parseJsonResponse(response);
  },

  markAllNotificationsRead: async (): Promise<any> => {
    const response = await fetch(`${API_URL}/notifications/mark-all-read`, { method: 'POST', credentials: 'include' });
    return await parseJsonResponse(response);
  },

  getUnreadNotificationCount: async (): Promise<{ count: number }> => {
    const response = await fetch(`${API_URL}/notifications/unread-count`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(response);
  },

  // ===== EDUCATIONAL CONTENT (Wikipedia, OpenStax, MIT OCW, arXiv, OER) =====
  searchContent: async (query: string, source?: string, limit: number = 5): Promise<any> => {
    const params = new URLSearchParams({ query, limit: String(limit) });
    if (source) params.append('source', source);
    const r = await fetch(`${API_URL}/content/search?${params.toString()}`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(r);
  },

  getWikipediaSummary: async (topic: string): Promise<any> => {
    const r = await fetch(`${API_URL}/content/wikipedia/${encodeURIComponent(topic)}`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(r);
  },

  // ===== ALTERNATIVE AI PROVIDERS (Groq, HuggingFace) =====
  getAIProviders: async (): Promise<any> => {
    const r = await fetch(`${API_URL}/ai/providers`, {
      method: 'GET', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
    });
    return await parseJsonResponse(r);
  },

  chatWithAI: async (message: string, provider: string = 'groq', history?: any[]): Promise<any> => {
    const r = await fetch(`${API_URL}/ai/chat`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
      body: JSON.stringify({ message, provider, history }),
    });
    return await parseJsonResponse(r);
  },
};
