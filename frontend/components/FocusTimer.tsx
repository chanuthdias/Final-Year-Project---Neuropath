
import React, { useEffect } from 'react';
import { useStore } from '../store';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react';
import { speak } from '../utils/speech';

export const FocusTimer: React.FC = () => {
  const { 
    isFocusTimerRunning, 
    focusTimeRemaining, 
    startFocusTimer, 
    stopFocusTimer, 
    tickFocusTimer,
    initialFocusTime,
    isTTSEnabled
  } = useStore();

  useEffect(() => {
    let interval: any;
    if (isFocusTimerRunning && focusTimeRemaining > 0) {
      interval = setInterval(() => {
        tickFocusTimer();
      }, 1000);
    } else if (focusTimeRemaining === 0) {
        // Timer finished handled in store tick
    }
    return () => clearInterval(interval);
  }, [isFocusTimerRunning, focusTimeRemaining]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const progress = initialFocusTime > 0 
    ? ((initialFocusTime - focusTimeRemaining) / initialFocusTime) * 100 
    : 0;

  const handleStart = () => {
    startFocusTimer(25); // Default 25 min Pomodoro
    speak("Starting 25 minute focus session.", isTTSEnabled);
  };

  const handleStop = () => {
    stopFocusTimer();
    speak("Focus timer stopped.", isTTSEnabled);
  };

  return (
    <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-full px-4 py-2 shadow-sm transition-all hover:shadow-md">
      <div className="relative w-8 h-8 flex items-center justify-center">
         {/* Circular Progress Background */}
         <svg className="w-full h-full transform -rotate-90">
             <circle cx="16" cy="16" r="14" stroke="#e5e7eb" strokeWidth="3" fill="none" />
             {isFocusTimerRunning && (
                 <circle 
                    cx="16" 
                    cy="16" 
                    r="14" 
                    stroke="#007bff" 
                    strokeWidth="3" 
                    fill="none" 
                    strokeDasharray={88} // 2 * pi * 14
                    strokeDashoffset={88 - (88 * progress / 100)}
                    className="transition-all duration-1000 ease-linear"
                 />
             )}
         </svg>
         <Clock className="w-4 h-4 text-gray-500 absolute" />
      </div>

      <div className="flex flex-col">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Focus Mode</span>
          <span className="text-sm font-mono font-bold text-gray-900 leading-none">
              {isFocusTimerRunning ? formatTime(focusTimeRemaining) : '25:00'}
          </span>
      </div>

      <div className="w-px h-6 bg-gray-200 mx-1"></div>

      <button 
        onClick={isFocusTimerRunning ? handleStop : handleStart}
        className={`
            p-1.5 rounded-full transition-colors flex items-center justify-center
            ${isFocusTimerRunning ? 'bg-red-50 text-red-500 hover:bg-red-100' : 'bg-blue-50 text-blue-600 hover:bg-blue-100'}
        `}
        title={isFocusTimerRunning ? "Stop Timer" : "Start 25m Focus"}
      >
          {isFocusTimerRunning ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
      </button>
    </div>
  );
};
