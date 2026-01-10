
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
import { useStore } from './store';
import { Toast } from './components/Toast';
import { PWAInstallPrompt } from './components/PWAInstallPrompt';
import { SensorySafety } from './components/SensorySafety';
import { VictoryConfetti } from './components/VictoryConfetti';

const App: React.FC = () => {
  const { currentScreen, accessibilitySettings, initializePreferences, setOffline, setPwaPrompt, setScreen, showNotification } = useStore();

  useEffect(() => {
    initializePreferences();

    // Offline Handling
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // PWA Prompt Handling
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setPwaPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Voice Navigation (Simple Implementation)
    // @ts-ignore
    if (window.webkitSpeechRecognition) {
      // @ts-ignore
      const recognition = new window.webkitSpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const lastResult = event.results[event.results.length - 1];
        const command = lastResult[0].transcript.trim().toLowerCase();

        console.log("Voice Command:", command);

        if (command.includes('dashboard')) { setScreen('dashboard'); showNotification("Navigating to Dashboard", "info"); }
        else if (command.includes('lessons') || command.includes('library')) { setScreen('my-lessons'); showNotification("Opening Library", "info"); }
        else if (command.includes('settings')) { setScreen('settings'); showNotification("Opening Settings", "info"); }
        else if (command.includes('path')) { setScreen('learning-path'); showNotification("Opening Learning Path", "info"); }
      };

      // Only start if explicitly enabled in future (privacy), 
      // for now we just initialize logic but don't start to avoid mic permission spam on load
      // recognition.start(); 
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Update HTML class for Big Text Mode since it uses rems based on root
  useEffect(() => {
    if (accessibilitySettings.bigTextMode) {
      document.documentElement.classList.add('big-text-mode');
    } else {
      document.documentElement.classList.remove('big-text-mode');
    }
  }, [accessibilitySettings.bigTextMode]);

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
      default: return <Login />;
    }
  };

  // Determine color adjustment class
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

  // Construct global class string for accessibility features handled via CSS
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
        // Content Scaling (Zoom) - distinct from Big Text Mode
        transform: accessibilitySettings.contentScaling !== 100 ? `scale(${accessibilitySettings.contentScaling / 100})` : 'none',
        transformOrigin: 'top left',
        width: accessibilitySettings.contentScaling !== 100 ? `${100 * (100 / accessibilitySettings.contentScaling)}%` : '100%',
        height: accessibilitySettings.contentScaling !== 100 ? `${100 * (100 / accessibilitySettings.contentScaling)}%` : '100%',

        // Manual override font size if needed (Settings page slider), though Big Text Mode handles the bulk
        fontSize: accessibilitySettings.fontSize !== 100 ? `${accessibilitySettings.fontSize}%` : undefined,
        lineHeight: `${accessibilitySettings.lineHeight}%`,
        letterSpacing: `${accessibilitySettings.letterSpacing === 100 ? 'normal' : (accessibilitySettings.letterSpacing - 100) / 500 + 'em'}`
      }}
    >
      <SensorySafety />
      <VictoryConfetti />
      <Toast />
      <PWAInstallPrompt />

      {/* Wrapper to handle key-based animations for page transitions */}
      <div key={currentScreen} className="animate-in fade-in slide-in-from-bottom-2 duration-500 w-full h-full">
        {renderScreen()}
      </div>
    </div>
  );
};

export default App;
