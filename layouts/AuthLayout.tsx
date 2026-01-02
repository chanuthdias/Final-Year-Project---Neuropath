import React from 'react';
import { useStore } from '../store';
import { Button } from '../components/UI';
import { Brain, Volume2, VolumeX } from 'lucide-react';
import { speak } from '../utils/speech';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
}) => {
  const { isTTSEnabled, toggleTTS } = useStore();

  return (
    <div className="min-h-screen w-full flex bg-[#e5e5e5] relative overflow-hidden">

      {/* Floating Accessibility Button */}
      <div className="fixed top-5 right-5 z-50">
        <Button
          onPress={toggleTTS}
          variant="secondary"
          className="!p-3 rounded-full shadow-md bg-white"
          aria-label={isTTSEnabled ? 'Disable Text to Speech' : 'Enable Text to Speech'}
        >
          {isTTSEnabled ? (
            <VolumeUpIcon fontSize="medium" />
          ) : (
            <VolumeOffIcon fontSize="medium" />
          )}
        </Button>
      </div>

      {/* LEFT PANEL */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center px-20 xl:px-28 relative">

        {/* Logo */}
        <div
          className="mb-14 cursor-default"
          onMouseEnter={() =>
            speak('NeuroPath. Learning Path Optimizer.', isTTSEnabled)
          }
        >
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-2xl">
              <div className="w-11 h-11 bg-[#007bff] rounded-xl flex items-center justify-center">
                <Brain className="text-white w-7 h-7" />
              </div>
            </div>

            <div>
              <h1 className="text-[40px] font-extrabold text-gray-900 leading-tight">
                NeuroPath
              </h1>
              <p className="text-lg text-gray-500 font-medium -mt-1">
                Learning Path Optimizer
              </p>
            </div>
          </div>
        </div>

        {/* Description */}
        <div
          className="max-w-lg cursor-default"
          onMouseEnter={() =>
            speak(
              'Neuro-inclusive learning platform. Adaptive AI that respects your cognitive processing. Built for ASD, ADHD, Dyslexia, and Dyspraxia support.',
              isTTSEnabled
            )
          }
        >
          <h2 className="text-3xl font-extrabold text-gray-900 mb-5">
            Neuro-inclusive learning platform
          </h2>
          <p className="text-gray-600 text-lg leading-relaxed">
            Adaptive AI that respects your cognitive processing.
            <br />
            Built for ASD, ADHD, Dyslexia, and Dyspraxia support.
          </p>
        </div>

        {/* Footer */}
        <div className="absolute bottom-10 left-20 text-gray-500 text-sm">
          © 2025 NeuroPath. All rights reserved.
        </div>
      </div>

      {/* BLUE RIGHT PANEL */}
      <div className="w-full lg:w-1/2 bg-[#007bff] lg:rounded-l-[40px] flex items-center justify-center px-6 sm:px-12 relative shadow-2xl">

        {/* Mobile Logo */}
        <div className="lg:hidden absolute top-8 left-8 flex items-center gap-2 text-white">
          <Brain className="w-8 h-8" />
          <span className="font-bold text-xl">NeuroPath</span>
        </div>

        {/* White Card */}
        <div className="bg-white w-full max-w-[735px] rounded-[20px] shadow-xl px-10 py-12">

          {/* Title */}
          <div
            className="mb-10"
            onMouseEnter={() => speak(`${title}. ${subtitle}`, isTTSEnabled)}
          >
            <h2 className="text-5xl font-extrabold text-gray-900 mb-2">
              {title}
            </h2>
            <p className="text-gray-500 text-lg">
              {subtitle}
            </p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
};
