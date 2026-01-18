
import React from 'react';
import { AuthLayout } from '../layouts/AuthLayout';
import { Button } from '../components/UI';
import { AlertCircle, GraduationCap, Users, School, ArrowRight } from 'lucide-react';
import { useStore } from '../store';
import { useForm } from 'react-hook-form';

const GOOGLE_CLIENT_ID = (import.meta as any).env.VITE_GOOGLE_CLIENT_ID;

type Role = 'student' | 'parent' | 'teacher';

export const Signup: React.FC = () => {
  const { setScreen, loginWithGoogle, loginAnonymously, error } = useStore();

  // Minimal form just for Role selection state
  const { watch, setValue } = useForm<{ role: Role }>({
    defaultValues: { role: 'student' }
  });

  const role = watch('role');

  const handleGoogleSignup = () => {
    if (window.google && GOOGLE_CLIENT_ID) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: GOOGLE_CLIENT_ID,
        scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/youtube.readonly',
        callback: (tokenResponse: any) => {
          if (tokenResponse && tokenResponse.access_token) {
            loginWithGoogle(tokenResponse.access_token);
          }
        },
      });
      client.requestAccessToken();
    } else {
      console.error("Google Client ID missing or script not loaded.");
    }
  };

  const handleDemoSignup = () => {
    loginAnonymously(role);
  };

  return (
    <AuthLayout title="Get Started" subtitle="Join via Google Secure Auth">
      <div className="flex flex-col gap-6">
        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="text-center mb-2">
          <label className="text-sm font-bold text-gray-500 uppercase tracking-wide">I am a...</label>
        </div>

        {/* Role Selection */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <button
            type="button"
            onClick={() => setValue('role', 'student')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${role === 'student' ? 'border-[#007bff] bg-blue-50 text-[#007bff]' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
          >
            <GraduationCap className="w-6 h-6 mb-1" />
            <span className="text-xs font-bold">Student</span>
          </button>
          <button
            type="button"
            onClick={() => setValue('role', 'parent')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${role === 'parent' ? 'border-[#007bff] bg-blue-50 text-[#007bff]' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
          >
            <Users className="w-6 h-6 mb-1" />
            <span className="text-xs font-bold">Parent</span>
          </button>
          <button
            type="button"
            onClick={() => setValue('role', 'teacher')}
            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${role === 'teacher' ? 'border-[#007bff] bg-blue-50 text-[#007bff]' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
          >
            <School className="w-6 h-6 mb-1" />
            <span className="text-xs font-bold">Teacher</span>
          </button>
        </div>

        <Button
          variant="primary"
          fullWidth
          className="flex items-center gap-3 text-white font-medium py-4 text-lg shadow-xl shadow-blue-500/30"
          onPress={handleGoogleSignup}
        >
          <span className="text-2xl font-bold bg-white text-blue-600 rounded-full w-8 h-8 flex items-center justify-center">G</span>
          Sign up with Google
        </Button>

        <Button
          variant="secondary"
          fullWidth
          className="flex items-center gap-3 font-medium py-3 text-base border-2 border-dashed border-gray-300"
          onPress={handleDemoSignup}
        >
          <ArrowRight className="w-5 h-5 text-gray-500" />
          Quick Demo Access
        </Button>

        <div className="text-center text-xs text-gray-400 mt-2">
          Google OAuth 2.0 ensures your password is never stored by us.
        </div>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-300" />
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-4 text-gray-500 font-medium">Already have an account?</span>
          </div>
        </div>

        <Button
          variant="secondary"
          fullWidth
          className="border-2 border-gray-200 text-gray-500 font-bold"
          onPress={() => setScreen('login')}
        >
          Login
        </Button>
      </div>
    </AuthLayout>
  );
};
