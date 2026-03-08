import Header from '../components/Header';
import { BrowserRouter } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';

// Mock AuthContext provider for Storybook
const MockAuthProvider = ({ children, authState }) => {
  return (
    <AuthContext.Provider value={authState}>
      {children}
    </AuthContext.Provider>
  );
};

// Mock ThemeContext provider for Storybook
const MockThemeProvider = ({ children, themeState }) => {
  return (
    <ThemeContext.Provider value={themeState}>
      {children}
    </ThemeContext.Provider>
  );
};

// Decorator to wrap component with required providers
const withProviders = (Story, context) => {
  // Default mock auth state (can be overridden with args)
  const defaultAuthState = context.args.authState || {
    user: null,
    isAuthenticated: false,
    logout: () => console.log('Mock logout called'),
    login: () => console.log('Mock login called'),
  };

  // Default mock theme state (can be overridden with args)
  const defaultThemeState = context.args.themeState || {
    theme: 'light',
    toggleTheme: () => console.log('Mock theme toggle called'),
  };

  return (
    <BrowserRouter>
      <MockAuthProvider authState={defaultAuthState}>
        <MockThemeProvider themeState={defaultThemeState}>
          <Story />
        </MockThemeProvider>
      </MockAuthProvider>
    </BrowserRouter>
  );
};

export default {
  title: 'Assets/Header',
  component: Header,
  parameters: {
    layout: 'fullscreen',
    chromatic: { disableSnapshot: true },
  },
  decorators: [withProviders],
};

export const LoggedOut = {
  args: {
    authState: {
      user: null,
      isAuthenticated: false,
      logout: () => console.log('Mock logout called'),
      login: () => console.log('Mock login called'),
    },
    themeState: {
      theme: 'light',
      toggleTheme: () => console.log('Mock theme toggle called'),
    }
  },
};
export const LoggedInAsUser = {
  args: {
    authState: {
      user: { role: 'user', name: 'Test User' },
      isAuthenticated: true,
      logout: () => console.log('Mock logout called'),
      login: () => console.log('Mock login called'),
    },
    themeState: {
      theme: 'light',
      toggleTheme: () => console.log('Mock theme toggle called'),
    }
  },
};

export const LoggedInAsResearcher = {
  args: {
    authState: {
      user: { role: 'researcher', name: 'Test Researcher' },
      isAuthenticated: true,
      logout: () => console.log('Mock logout called'),
      login: () => console.log('Mock login called'),
    },
    themeState: {
      theme: 'light',
      toggleTheme: () => console.log('Mock theme toggle called'),
    }
  },
};

export const LoggedInAsAdmin = {
  args: {
    authState: {
      user: { role: 'admin', name: 'Test Admin' },
      isAuthenticated: true,
      logout: () => console.log('Mock logout called'),
      login: () => console.log('Mock login called'),
    },
    themeState: {
      theme: 'light',
      toggleTheme: () => console.log('Mock theme toggle called'),
    }
  },
};