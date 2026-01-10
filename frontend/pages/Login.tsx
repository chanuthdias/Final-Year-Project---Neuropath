
import React, { useState, useEffect } from 'react';
import { AuthLayout } from '../layouts/AuthLayout';
import { InputField, Button, Link } from '../components/UI';
import { Mail, Lock, AlertCircle, Eye, EyeOff, Smile, Meh, Frown, Angry } from 'lucide-react';
import { useStore } from '../store';

const GOOGLE_CLIENT_ID = '89265069858-flobpjpu57v0mdbvme60no2bikv4ttuf.apps.googleusercontent.com';

declare global {
  interface Window {
    google: any;
  }
}

export const Login: React.FC = () => {
  const { setScreen, login, loginWithGoogle, isLoading, error, setMood } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [moodSelection, setMoodSelection] = useState<string | null>(null);

  useEffect(() => {
    if (window.google) {
      // Init logic if needed
    }
  }, []);

  const handleGoogleLogin = () => {
    if (window.google) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/youtube.readonly',
        callback: (tokenResponse: any) => {
          if (tokenResponse && tokenResponse.access_token) {
            if (moodSelection) setMood(moodSelection);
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
    if (moodSelection) setMood(moodSelection);
    login(email, password);
  };

  // Step 1: Mood Check-in
  if (!moodSelection) {
    return (
      <AuthLayout title="Check In" subtitle="How are you feeling right now?">
        <div className="flex flex-col items-center gap-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <button
              onClick={() => setMoodSelection('Happy')}
              className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-yellow-50 hover:bg-yellow-100 transition-all hover:scale-105 border-2 border-transparent hover:border-yellow-400"
            >
              <Smile className="w-12 h-12 text-yellow-500" />
              <span className="font-bold text-gray-700">Great</span>
            </button>
            <button
              onClick={() => setMoodSelection('Okay')}
              className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-blue-50 hover:bg-blue-100 transition-all hover:scale-105 border-2 border-transparent hover:border-blue-400"
            >
              <Meh className="w-12 h-12 text-blue-500" />
              <span className="font-bold text-gray-700">Okay</span>
            </button>
            <button
              onClick={() => setMoodSelection('Sad')}
              className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-purple-50 hover:bg-purple-100 transition-all hover:scale-105 border-2 border-transparent hover:border-purple-400"
            >
              <Frown className="w-12 h-12 text-purple-500" />
              <span className="font-bold text-gray-700">Down</span>
            </button>
            <button
              onClick={() => setMoodSelection('Stressed')}
              className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-red-50 hover:bg-red-100 transition-all hover:scale-105 border-2 border-transparent hover:border-red-400"
            >
              <Angry className="w-12 h-12 text-red-500" />
              <span className="font-bold text-gray-700">Stressed</span>
            </button>
          </div>
          <button
            onClick={() => setMoodSelection('Skipped')}
            className="text-gray-400 text-sm hover:text-gray-600 underline"
          >
            Skip Check-in
          </button>
        </div>
      </AuthLayout>
    );
  }

  // Step 2: Login Form
  return (
    <AuthLayout title="HELLO !" subtitle="Sign up to get started">
      <form onSubmit={handleLogin} className="flex flex-col gap-4 animate-in slide-in-from-right fade-in duration-300">
        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="text-sm text-center text-gray-500 mb-2">
          Feeling <span className="font-bold text-[#007bff]">{moodSelection}</span> today.
          <button type="button" onClick={() => setMoodSelection(null)} className="ml-2 text-xs underline">Change</button>
        </div>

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
          {/* SVG Content Omitted for Brevity - kept generic icon */}
          <span className="text-xl">G</span>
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
