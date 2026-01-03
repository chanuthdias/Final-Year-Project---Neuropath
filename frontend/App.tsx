import React from 'react';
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
import { useStore } from './store';

const App: React.FC = () => {
  const { currentScreen } = useStore();

  switch (currentScreen) {
    case 'login':
      return <Login />;
    case 'signup':
      return <Signup />;
    case 'welcome':
      return <Welcome />;
    case 'quiz':
      return <Quiz />;
    case 'results':
      return <Results />;
    case 'dashboard':
      return <Dashboard />;
    case 'learning-path':
      return <LearningPath />;
    case 'progress':
      return <Progress />;
    case 'insights':
      return <Insights />;
    case 'my-lessons':
      return <MyLessons />;
    case 'settings':
      return <Settings />;
    default:
      return <Login />;
  }
};

export default App;