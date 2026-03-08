import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import RequestEducator from '../pages/RequestEducator';
import { AuthContext } from '../contexts/AuthContext';

// Create a proper mock AuthProvider that provides the context without any router
const MockAuthProvider = ({ children, mockUser, mockIsAuthenticated, mockLoading = false }) => {
  const mockContextValue = {
    user: mockUser,
    isAuthenticated: mockIsAuthenticated,
    loading: mockLoading,
    error: null,
    login: () => Promise.resolve({ user: mockUser }),
    logout: () => Promise.resolve(),
  };

  return (
    <AuthContext.Provider value={mockContextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export default {
  title: 'Pages/RequestEducator',
  component: RequestEducator,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'The RequestEducator page allows authenticated users to request educator/researcher privileges on the platform.',
      },
    },
  },
};

// Default story - Regular user requesting educator status
export const Default = {
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/request-educator']}>
        <MockAuthProvider 
          mockUser={{ id: '1', name: 'John Doe', email: 'john@example.com', role: 'user' }}
          mockIsAuthenticated={true}
        >
          <div style={{ padding: '1rem', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
            <Story />
          </div>
        </MockAuthProvider>
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story: 'Default view for an authenticated regular user who wants to request educator status.',
      },
    },
  },
};

// With custom styling for mobile view
export const MobileView = {
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/request-educator']}>
        <MockAuthProvider 
          mockUser={{ id: '1', name: 'John Doe', email: 'john@example.com', role: 'user' }}
          mockIsAuthenticated={true}
        >
          <div style={{ maxWidth: '375px', margin: '0 auto', padding: '1rem', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
            <Story />
          </div>
        </MockAuthProvider>
      </MemoryRouter>
    ),
  ],
  parameters: {
    viewport: {
      defaultViewport: 'mobile1',
    },
    docs: {
      description: {
        story: 'Mobile responsive view of the RequestEducator page.',
      },
    },
  },
};

// Loading state simulation
export const LoadingState = {
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={['/request-educator']}>
        <MockAuthProvider 
          mockUser={{ id: '1', name: 'John Doe', email: 'john@example.com', role: 'user' }}
          mockIsAuthenticated={true}
          mockLoading={true}
        >
          <div style={{ padding: '1rem', minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
            <div style={{ position: 'relative' }}>
              <Story />
              <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'rgba(255, 255, 255, 0.8)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
                color: '#666'
              }}>
                Loading...
              </div>
            </div>
          </div>
        </MockAuthProvider>
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: {
        story: 'Simulated loading state while authentication is being processed.',
      },
    },
  },
};