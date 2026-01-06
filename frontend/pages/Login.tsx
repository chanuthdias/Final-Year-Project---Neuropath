
import React, { useState, useEffect } from 'react';
import { AuthLayout } from '../layouts/AuthLayout';
import { InputField, Button, Link } from '../components/UI';
import { Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../store';

// Placeholder Client ID - Replace with your own from Google Cloud Console
const GOOGLE_CLIENT_ID = '89265069858-flobpjpu57v0mdbvme60no2bikv4ttuf.apps.googleusercontent.com';

declare global {
  interface Window {
    google: any;
  }
}

export const Login: React.FC = () => {
  const { setScreen, login, loginWithGoogle, isLoading, error } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    // Check if Google script is loaded
    if (window.google) {
      // We use initTokenClient (OAuth 2.0 Implicit Flow) to get an access token
      // directly, which we can then use for YouTube API calls.
      // If we just wanted login, we'd use initGoogleOneTap or renderButton (ID Token).
    }
  }, []);

  const handleGoogleLogin = () => {
    if (window.google) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        // Scopes: User Info for login, YouTube Readonly for fetching lessons
        scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/youtube.readonly',
        callback: (tokenResponse: any) => {
          if (tokenResponse && tokenResponse.access_token) {
            loginWithGoogle(tokenResponse.access_token);
          }
        },
      });
      client.requestAccessToken();
    } else {
      alert("Google Sign-In script not loaded yet. Please refresh.");
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(email, password);
  };

  return (
    <AuthLayout title="HELLO !" subtitle="Sign up to get started">
      <form onSubmit={handleLogin} className="flex flex-col gap-4">
        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <InputField
          placeholder="Email Address"
          type="email"
          icon={<Mail size={20} />}
          value={email}
          onChange={setEmail}
          isRequired
          autoComplete="email"
        />

        <InputField
          placeholder="Password"
          type={showPassword ? "text" : "password"}
          icon={<Lock size={20} />}
          rightIcon={
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="focus:outline-none">
              {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
            </button>
          }
          value={password}
          onChange={setPassword}
          isRequired
          autoComplete="current-password"
        />

        <Button
          type="submit"
          fullWidth
          className={`mt-2 text-lg shadow-blue-500/40 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          isDisabled={isLoading}
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </Button>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-4 text-gray-500 font-medium">OR</span>
          </div>
        </div>

        <Button
          variant="secondary"
          fullWidth
          className="flex items-center gap-3 text-gray-600 font-medium"
          onPress={handleGoogleLogin}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          Login with Google
        </Button>

        <Button
          variant="secondary"
          fullWidth
          className="border-2 border-gray-200 text-gray-500 font-bold"
          onPress={() => setScreen('signup')}
        >
          Sign Up
        </Button>

        <div className="text-center mt-4">
          <span className="text-gray-500">Forgot Password ? </span>
          <Link variant="primary" href="#">Click here</Link>
        </div>
      </form>
    </AuthLayout>
  );
};
