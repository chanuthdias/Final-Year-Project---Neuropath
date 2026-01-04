
// This points to your local backend server
const API_URL = 'http://localhost:5000/api';

interface AuthResponse {
  user: {
    name: string;
    email: string;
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

  // Fetch Questions from DB
  getQuestions: async (): Promise<any[]> => {
    const response = await fetch(`${API_URL}/questions`);
    if (!response.ok) throw new Error('Failed');
    return response.json();
  }
};
