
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

export const api = {
  // Sign up a new user
  signup: async (name: string, email: string, password: string): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Signup failed');
      }

      return await response.json();
    } catch (error) {
      throw error;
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

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Login failed');
      }

      return await response.json();
    } catch (error) {
      throw error;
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

        if (!response.ok) {
            throw new Error('Failed to update neuro type');
        }
        return await response.json();
    } catch (error) {
        throw error;
    }
  },

  // Fetch Questions from DB
  getQuestions: async (): Promise<any[]> => {
    try {
      const response = await fetch(`${API_URL}/questions`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch questions');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  },

  // Search YouTube for Academic Content
  searchYouTube: async (query: string): Promise<any[]> => {
    try {
      const response = await fetch(`${API_URL}/youtube/search?query=${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to search videos');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }
};
