import React from 'react';
import { Button } from '../components/UI';
import { useStore } from '../store';
import { Brain, Volume2, VolumeX } from 'lucide-react';
import { speak } from '../utils/speech';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';

// ✅ Correct SVG import for Vite
import TaskIllustration from '../illustrations/assets/illustration.svg?react';

export const Welcome: React.FC = () => {
  const { isTTSEnabled, toggleTTS, user } = useStore();

  return (
    <div className="min-h-screen bg-[#e5e5e5] flex flex-col items-center justify-center relative p-4">

      {/* Accessibility Controls */}
      <div className="absolute top-4 right-4">
        <Button
          onPress={toggleTTS}
          variant="secondary"
          className="!p-3 rounded-full shadow-md bg-white"
          aria-label={isTTSEnabled ? 'Disable Text to Speech' : 'Enable Text to Speech'}
        >
          {isTTSEnabled ? (
            <Volume2 className="text-[#007bff]" />
          ) : (
            <VolumeX className="text-gray-400" />
          )}
        </Button>
      </div>

      <div className="flex flex-col items-center max-w-4xl w-full text-center">

        {/* Header */}
        <div
          className="flex flex-col items-center gap-2 mb-10 cursor-default"
          onMouseEnter={() => speak('NeuroPath. Learning Path Optimizer.', isTTSEnabled)}
        >
          <div className="w-16 h-16 bg-[#007bff] rounded-2xl flex items-center justify-center mb-2 shadow-lg shadow-blue-500/30">
            <Brain className="text-white w-10 h-10" />
          </div>

          <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight">
            NeuroPath
          </h1>
          <p className="text-xl text-gray-500 font-medium">
            Learning Path Optimizer
          </p>
        </div>

        {/* Illustration */}
        <div
          className="relative mb-12"
          role="img"
          aria-label="Illustration of a person organizing tasks efficiently"
        >
          <div className="
            w-[300px] h-[300px]
            md:w-[400px] md:h-[300px]
            bg-white rounded-3xl
            border-4 border-white
            shadow-xl overflow-hidden
            flex items-center justify-center
          ">
            <TaskIllustration className="w-full h-full object-contain" />

          </div>
        </div>

        {/* Welcome Text */}
        <div
          className="mb-10 max-w-2xl cursor-default"
          onMouseEnter={() =>
            speak(
              `Welcome Onboard ${user?.name || ''}! We are thrilled to welcome you to your Personalized STEM Journey. Let's complete a quick quiz to tailor your experience. Takes 5 minutes – helps with pacing, audio, and more.`,
              isTTSEnabled
            )
          }
        >
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">
            Welcome Onboard !
          </h2>

          <p className="text-lg md:text-xl text-gray-700 leading-relaxed">
            We are thrilled to welcome you to your Personalized STEM Journey
            <br className="hidden md:block" />
            Let’s complete a quick quiz to tailor your experience
            <br className="hidden md:block" />
            Takes 5 minutes – helps with pacing, audio, and more
          </p>
        </div>

        {/* CTA */}
        <Button
          className="
            px-10 py-4 text-xl rounded-full
            bg-[#007bff] hover:bg-blue-600
            flex items-center gap-3
            shadow-xl shadow-blue-500/40
            transform hover:scale-105 transition-all duration-300
          "
          onPress={() => alert('Starting Quiz...')}
        >
          Start Quiz <ArrowForwardOutlinedIcon />
        </Button>
      </div>
    </div>
  );
};
