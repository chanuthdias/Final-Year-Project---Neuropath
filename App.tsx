import React from 'react';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Welcome } from './pages/Welcome';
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
    default:
      return <Login />;
  }
};

export default App;