import React, { useState } from 'react';
import { AuthLayout } from '../layouts/AuthLayout';
import { InputField, Button, Link } from '../components/UI';
import { useStore } from '../store';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PasswordIcon from '@mui/icons-material/Password';

export const Login: React.FC = () => {
  const { setScreen, login } = useStore();
  const [email, setEmail] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login(email);
  };

  return (
    <AuthLayout
      title="HELLO !"
      subtitle="Sign up to get started"
    >
      <form
        onSubmit={handleLogin}
        className="flex flex-col gap-6 mt-8"
      >
        {/* Email */}
        <InputField
          placeholder="Email Address"
          type="email"
          icon={<EmailOutlinedIcon fontSize="medium" />}
          value={email}
          onChange={setEmail}
          isRequired
          autoComplete="email"
          className="h-14 rounded-full px-6 text-base"
        />

        {/* Password */}
        <InputField
          placeholder="Password"
          type="password"
          icon={<PasswordIcon fontSize="medium" />}
          isRequired
          autoComplete="current-password"
          className="h-14 rounded-full px-6 text-base"
        />

        {/* Login Button */}
        <Button
          type="submit"
          fullWidth
          className="
            mt-2 h-14 rounded-full text-lg font-semibold
            shadow-lg shadow-blue-500/30
          "
        >
          Login
        </Button>

        {/* OR Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-4 text-sm text-gray-400 font-medium">
              OR
            </span>
          </div>
        </div>

        {/* Google Login */}
        <Button
          variant="secondary"
          fullWidth
          className="
            h-14 rounded-full
            flex items-center justify-center gap-3
            border border-gray-300
            bg-white text-gray-600 font-medium
          "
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

        {/* Sign Up */}
        <Button
          variant="secondary"
          fullWidth
          className="
            h-14 rounded-full
            border-2 border-gray-200
            text-gray-500 font-semibold
          "
          onPress={() => setScreen('signup')}
        >
          Sign Up
        </Button>

        {/* Forgot Password */}
        <div className="text-center mt-6 text-l">
          <span className="text-gray-500">Forgot Password ? </span>
          <Link variant="primary" href="#">
            Click here
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};