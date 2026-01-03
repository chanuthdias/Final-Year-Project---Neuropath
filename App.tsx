import React from 'react';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Welcome } from './pages/Welcome';
import { Quiz } from './pages/Quiz';
import { Results } from './pages/Results';
import { Dashboard } from './pages/Dashboard';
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
    default:
      return <Login />;
  }
};

export default App;