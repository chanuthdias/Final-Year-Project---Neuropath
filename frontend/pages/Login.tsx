
import React, { useState, useEffect } from 'react';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from '../components/UI';
import { AlertCircle, Smile, Meh, Frown, Angry, ArrowRight } from 'lucide-react';
import { useStore } from '../store';

const GOOGLE_CLIENT_ID = (import.meta as any).env.VITE_GOOGLE_CLIENT_ID;

declare global {
  interface Window {
    google: any;
  }
}

export const Login: React.FC = () => {
  const { setScreen, loginWithGoogle, loginAnonymously, error, setMood } = useStore();
  const [moodSelection, setMoodSelection] = useState<string | null>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) {
      console.warn("Missing Google Client ID in environment variables. Google Sign-In may not work.");
    }
  }, []);

  const handleGoogleLogin = () => {
    if (window.google && GOOGLE_CLIENT_ID) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/youtube.readonly',
        callback: (tokenResponse: any) => {
          if (tokenResponse?.error) {
            console.error("Google OAuth error:", tokenResponse);
            alert(tokenResponse.error_description || tokenResponse.error || "Google sign-in failed.");
            return;
          }

          if (tokenResponse?.access_token) {
            if (moodSelection) setMood(moodSelection);
            loginWithGoogle(tokenResponse.access_token);
            return;
          }

          alert("Google sign-in did not return an access token.");
        },
      });
      client.requestAccessToken();
    } else {
      alert("Google Sign-In is not configured correctly or script not loaded.");
    }
  };

  const handleDemoLogin = () => {
    if (moodSelection) setMood(moodSelection);
    loginAnonymously();
  };

  // Step 1: Mood Check-in
  if (!moodSelection) {
    return (
      <AuthLayout title="Check In" subtitle="How are you feeling right now?">
        <div className="flex flex-col items-center gap-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <button onClick={() => setMoodSelection('Happy')} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-yellow-50 hover:bg-yellow-100 transition-all hover:scale-105 border-2 border-transparent hover:border-yellow-400">
              <Smile className="w-12 h-12 text-yellow-500" />
              <span className="font-bold text-gray-700">Great</span>
            </button>
            <button onClick={() => setMoodSelection('Okay')} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-blue-50 hover:bg-blue-100 transition-all hover:scale-105 border-2 border-transparent hover:border-blue-400">
              <Meh className="w-12 h-12 text-blue-500" />
              <span className="font-bold text-gray-700">Okay</span>
            </button>
            <button onClick={() => setMoodSelection('Sad')} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-purple-50 hover:bg-purple-100 transition-all hover:scale-105 border-2 border-transparent hover:border-purple-400">
              <Frown className="w-12 h-12 text-purple-500" />
              <span className="font-bold text-gray-700">Down</span>
            </button>
            <button onClick={() => setMoodSelection('Stressed')} className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-red-50 hover:bg-red-100 transition-all hover:scale-105 border-2 border-transparent hover:border-red-400">
              <Angry className="w-12 h-12 text-red-500" />
              <span className="font-bold text-gray-700">Stressed</span>
            </button>
          </div>
          <button onClick={() => setMoodSelection('Skipped')} className="text-gray-400 text-sm hover:text-gray-600 underline">
            Skip Check-in
          </button>
        </div>
      </AuthLayout>
    );
  }

  // Step 2: Login Options
  return (
    <AuthLayout title="Welcome Back" subtitle="Sign in secure & passwordless">
      <div className="flex flex-col gap-6 animate-in slide-in-from-right fade-in duration-300">
        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="text-sm text-center text-gray-500">
          Feeling <span className="font-bold text-[#007bff]">{moodSelection}</span> today.
          <button type="button" onClick={() => setMoodSelection(null)} className="ml-2 text-xs underline">Change</button>
        </div>

        <Button
          variant="primary"
          fullWidth
          className="flex items-center gap-3 text-white font-medium py-4 text-lg shadow-xl shadow-blue-500/30"
          onPress={handleGoogleLogin}
        >
          <span className="text-2xl font-bold bg-white text-blue-600 rounded-full w-8 h-8 flex items-center justify-center">G</span>
          Sign in with Google
        </Button>

        <div className="flex items-center justify-center">
          <span className="text-gray-400 text-sm">OR</span>
        </div>

        <Button
          variant="secondary"
          fullWidth
          className="flex items-center gap-3 font-medium py-3 text-base border-2 border-dashed border-gray-300"
          onPress={handleDemoLogin}
        >
          <ArrowRight className="w-5 h-5 text-gray-500" />
          Continue as Demo Student
        </Button>

        <div className="text-center text-xs text-gray-400 mt-2">
          Use "Continue as Demo Student" if Google Auth fails.
        </div>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-4 text-gray-500 font-medium">New Here?</span>
          </div>
        </div>

        <Button
          variant="secondary"
          fullWidth
          className="border-2 border-gray-200 text-gray-500 font-bold"
          onPress={() => setScreen('signup')}
        >
          Create Account
        </Button>
      </div>
    </AuthLayout>
  );
};
