
import React, { useEffect } from 'react';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Welcome } from './pages/Welcome';
import { Quiz } from './pages/Quiz';
import { Results } from './pages/Results';
import { Dashboard } from './pages/Dashboard';
import { LearningPath } from './pages/LearningPath';
import { Progress } from './pages/Progress';
import { Insights } from './pages/Insights';
import { MyLessons } from './pages/MyLessons';
import { Settings } from './pages/Settings';
import { About } from './pages/About';
import { Community } from './pages/Community';
import { Summary } from './pages/Summary';
import { ResetPassword } from './pages/ResetPassword';
import { useStore } from './store';
import { Toast } from './components/Toast';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { SensorySafety } from './components/SensorySafety';
import { VictoryConfetti } from './components/VictoryConfetti';
import { CrisisSupport } from './components/CrisisSupport';
import { speak } from './utils/speech';
import { Mic } from 'lucide-react';

const App: React.FC = () => {
  const { currentScreen, accessibilitySettings, updateAccessibilitySetting, initializePreferences, setOffline, setPwaPrompt, setScreen, showNotification, lastSpokenPhrase, isTTSEnabled, isDictating, mood, setCrisisModalOpen } = useStore();

  useEffect(() => {
    initializePreferences();

    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setPwaPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // --- Crisis Gentle Detection Logic ---
  // Only show once per session, not every login
  useEffect(() => {
    if (mood === 'Sad' || mood === 'Stressed') {
      const alreadyShown = sessionStorage.getItem('neuroPath_crisisShown');
      if (!alreadyShown) {
        const timer = setTimeout(() => {
          setCrisisModalOpen(true);
          sessionStorage.setItem('neuroPath_crisisShown', 'true');
        }, 5000);
        return () => clearTimeout(timer);
      }
    }
  }, [mood]);

  // --- Voice Control Logic ---
  useEffect(() => {
    // @ts-ignore
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) return;

    const recognition = new Recognition();
    recognition.continuous = true;
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      // If user is dictating elsewhere (e.g. Chat), ignore global commands
      if (useStore.getState().isDictating) return;

      const lastResult = event.results[event.results.length - 1];
      if (!lastResult.isFinal) return;

      const command = lastResult[0].transcript.trim().toLowerCase();
      console.log("Global Voice Command Detected:", command);

      // Navigation Commands
      if (command.includes('dashboard')) { setScreen('dashboard'); showNotification("Navigating to Dashboard", "info"); }
      else if (command.includes('library') || command.includes('lessons')) { setScreen('my-lessons'); showNotification("Opening Library", "info"); }
      else if (command.includes('settings')) { setScreen('settings'); showNotification("Opening Settings", "info"); }
      else if (command.includes('path')) { setScreen('learning-path'); showNotification("Opening Learning Path", "info"); }

      // Video Controls
      else if (command.includes('next video') || command.includes('start next')) {
        window.dispatchEvent(new CustomEvent('voice-action', { detail: { type: 'next-video' } }));
        showNotification("Command: Next Video", "info");
      }
      else if (command.includes('go back') || command.includes('rewind') || command.includes('seconds')) {
        window.dispatchEvent(new CustomEvent('voice-action', { detail: { type: 'rewind' } }));
        showNotification("Command: Rewind 30s", "info");
      }
      else if (command.includes('show notes') || command.includes('open notes')) {
        window.dispatchEvent(new CustomEvent('voice-action', { detail: { type: 'open-notes' } }));
        showNotification("Command: Show Notes", "info");
      }

      // System
      else if (command.includes('repeat') || command.includes('say again')) {
        const phrase = useStore.getState().lastSpokenPhrase;
        if (phrase) speak(phrase, true); // Force enable for repeat command
      }
    };

    recognition.onend = () => {
      // Restart if enabled and not dictating (simple keep-alive)
      if (accessibilitySettings.voiceControlEnabled && !useStore.getState().isDictating) {
        try { recognition.start(); } catch (e) { }
      }
    };

    if (accessibilitySettings.voiceControlEnabled) {
      try { recognition.start(); } catch (e) { }
    }

    return () => {
      recognition.stop();
    };
  }, [accessibilitySettings.voiceControlEnabled, isDictating]); // Re-run if dictating state changes to ensure cleanliness

  useEffect(() => {
    if (accessibilitySettings.bigTextMode) {
      document.documentElement.classList.add('big-text-mode');
    } else {
      document.documentElement.classList.remove('big-text-mode');
    }
  }, [accessibilitySettings.bigTextMode]);

  useEffect(() => {
    if (accessibilitySettings.readableFont) {
      document.body.classList.add('font-dyslexic');
    } else {
      document.body.classList.remove('font-dyslexic');
    }
  }, [accessibilitySettings.readableFont]);

  const renderScreen = () => {
    switch (currentScreen) {
      case 'login': return <Login />;
      case 'signup': return <Signup />;
      case 'welcome': return <Welcome />;
      case 'quiz': return <Quiz />;
      case 'results': return <Results />;
      case 'dashboard': return <Dashboard />;
      case 'learning-path': return <LearningPath />;
      case 'progress': return <Progress />;
      case 'insights': return <Insights />;
      case 'my-lessons': return <MyLessons />;
      case 'saved-lessons': return <MyLessons />;
      case 'settings': return <Settings />;
      case 'about': return <About />;
      case 'community': return <Community />;
      case 'summary': return <Summary />;
      case 'reset-password': return <ResetPassword />;
      default: return <Login />;
    }
  };

  const getColorAdjustmentClass = () => {
    const { contrast, saturation, invertColors } = accessibilitySettings;
    if (invertColors) return 'acc-invert';
    if (saturation === 'monochrome') return 'acc-saturation-mono';
    if (saturation === 'high') return 'acc-saturation-high';
    if (saturation === 'low') return 'acc-saturation-low';
    if (contrast === 'dark') return 'acc-contrast-dark';
    if (contrast === 'light') return 'acc-contrast-light';
    if (contrast === 'high-contrast') return 'acc-contrast-high';
    return '';
  };

  // Apply contrast as inline filter style for reliable cross-browser support
  const getFilterStyle = (): React.CSSProperties => {
    const { contrast, saturation, invertColors, brightness } = accessibilitySettings;
    const filters: string[] = [];
    
    if (brightness && brightness !== 100) {
      filters.push(`brightness(${brightness / 100})`);
    }
    if (invertColors) {
      filters.push('invert(1) hue-rotate(180deg)');
    } else if (contrast === 'dark') {
      filters.push('invert(1) hue-rotate(180deg) contrast(1.1)');
    } else if (contrast === 'light') {
      filters.push('contrast(1.25)');
    } else if (contrast === 'high-contrast') {
      filters.push('contrast(1.5)');
    }
    if (saturation === 'monochrome') {
      filters.push('grayscale(1)');
    } else if (saturation === 'high') {
      filters.push('saturate(1.5)');
    } else if (saturation === 'low') {
      filters.push('saturate(0.5)');
    }
    
    return filters.length > 0 ? { filter: filters.join(' ') } : {};
  };

  const globalClasses = [
    'w-full h-full',
    accessibilitySettings.highlightLinks ? 'highlight-links' : '',
    accessibilitySettings.highlightTitles ? 'highlight-titles' : '',
    accessibilitySettings.hideImages ? 'hide-images' : '',
    accessibilitySettings.stopAnimations ? 'stop-animations' : '',
    accessibilitySettings.bigCursor ? 'big-cursor' : '',
    getColorAdjustmentClass()
  ].filter(Boolean).join(' ');

  return (
    <div
      id="app-wrapper"
      className={globalClasses}
      style={{
        ...getFilterStyle(),
        transform: accessibilitySettings.contentScaling !== 100 ? `scale(${accessibilitySettings.contentScaling / 100})` : 'none',
        transformOrigin: 'top left',
        width: accessibilitySettings.contentScaling !== 100 ? `${100 * (100 / accessibilitySettings.contentScaling)}%` : '100%',
        height: accessibilitySettings.contentScaling !== 100 ? `${100 * (100 / accessibilitySettings.contentScaling)}%` : '100%',
        fontSize: accessibilitySettings.fontSize !== 100 ? `${accessibilitySettings.fontSize}%` : undefined,
        lineHeight: `${accessibilitySettings.lineHeight / 100}`,
        letterSpacing: `${accessibilitySettings.letterSpacing === 100 ? 'normal' : (accessibilitySettings.letterSpacing - 100) / 1000 + 'em'}`,
        // @ts-ignore
        '--animation-speed': `${1 / (accessibilitySettings.animationSpeed || 1)}`,
      }}
    >
      <SensorySafety />
      <CrisisSupport />
      <VictoryConfetti />
      <Toast />
      <PWAInstallPrompt />

      {/* Voice Status Indicator */}
      {accessibilitySettings.voiceControlEnabled && !isDictating && (
        <div className="fixed top-4 right-20 z-[999] bg-black/80 text-white text-[10px] px-2 py-1 rounded-full flex items-center gap-1 opacity-50 hover:opacity-100 pointer-events-none">
          <Mic className="w-3 h-3 text-red-500 animate-pulse" /> Listening...
        </div>
      )}

      <div
        key={currentScreen}
        className="animate-in fade-in slide-in-from-bottom-2 duration-500 w-full h-full"
        style={{ animationDuration: `calc(500ms * var(--animation-speed, 1))` }}
      >
        {renderScreen()}
      </div>
    </div>
  );
};

export default App;
