import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import Register from '../pages/Register';

// Mock fetch responses for different scenarios
const mockFetchResponse = (shouldSucceed, message, delay = 100) => {
    const originalFetch = window.fetch;
    
    window.fetch = (...args) => {
        // Only mock our registration endpoint
        if (args[0].includes('/api/auth/register')) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({
                        ok: shouldSucceed,
                        status: shouldSucceed ? 201 : 400,
                        json: () => Promise.resolve({
                            message: shouldSucceed ? message : undefined,
                            error: shouldSucceed ? undefined : message
                        })
                    });
                }, delay);
            });
        }
        // Mock resend verification endpoint
        if (args[0].includes('/api/auth/resend-verification')) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({
                        ok: true,
                        status: 200,
                        json: () => Promise.resolve({
                            message: 'Verification email sent successfully.'
                        })
                    });
                }, delay);
            });
        }
        // For other requests, use original fetch
        return originalFetch(...args);
    };
    
    return () => {
        window.fetch = originalFetch;
    };
};

export default {
    title: 'Pages/Register',
    component: Register,
    parameters: {
        layout: 'fullscreen',
        docs: {
            description: {
                component: 'The Register page allows new users to create an account on the platform.',
            },
        },
    },
};

// Default registration form
export const Default = {
    decorators: [
        (Story) => (
            <MemoryRouter initialEntries={['/register']}>
                <div className="app-container">
                    <main>
                        <Story />
                    </main>
                </div>
            </MemoryRouter>
        ),
    ],
    parameters: {
        docs: {
            description: {
                story: 'Default registration form for new users.',
            },
        },
    },
};

// Registration form with pre-filled data for testing
export const WithSampleData = {
    decorators: [
        (Story) => {
            // Pre-fill form with sample data for demo purposes
            React.useEffect(() => {
                const nameField = document.querySelector('#name');
                const emailField = document.querySelector('#email');
                const birthdateField = document.querySelector('#birthdate');
                const institutionField = document.querySelector('#institution');
                const aboutField = document.querySelector('#about');
                
                if (nameField) nameField.value = 'John Doe';
                if (emailField) emailField.value = 'john.doe@example.com';
                if (birthdateField) birthdateField.value = '1990-01-15';
                if (institutionField) institutionField.value = 'University of Example';
                if (aboutField) aboutField.value = 'Interested in AI literacy and education.';
            }, []);
            
            return (
                <MemoryRouter initialEntries={['/register']}>
                    <div className="app-container">
                        <main>
                            <Story />
                        </main>
                    </div>
                </MemoryRouter>
            );
        },
    ],
    parameters: {
        docs: {
            description: {
                story: 'Registration form with sample data pre-filled for demonstration.',
            },
        },
    },
};

// Success state - after successful registration
export const RegistrationSuccess = {
    decorators: [
        (Story) => {
            // Mock successful registration
            mockFetchResponse(true, 'User registered successfully.');
            
            // Create a wrapper component that starts in the registered state
            const RegisterWrapper = () => {
                const [registered, setRegistered] = React.useState(true);
                const [formData] = React.useState({
                    email: 'john.doe@example.com'
                });
                
                if (registered) {
                    return (
                        <div className="auth-container">
                            <div className="auth-box">
                                <h2>Registration Successful!</h2>
                                <div className="verification-message">
                                    <p>We've sent a verification email to <strong>{formData.email}</strong>.</p>
                                    <p>Please check your inbox and click the verification link to complete your registration.</p>
                                    <p>The verification link will expire in 15 minutes.</p>
                                    
                                    <div className="verification-actions">
                                        <button 
                                            className="auth-button"
                                            onClick={() => alert('Would navigate to login')}
                                        >
                                            Go to Login
                                        </button>
                                        
                                        <button 
                                            className="auth-button secondary"
                                            onClick={() => alert('Verification email resent')}
                                        >
                                            Resend Verification Email
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                }
                
                return <Register />;
            };
            
            return (
                <MemoryRouter initialEntries={['/register']}>
                    <div className="app-container">
                        <main>
                            <RegisterWrapper />
                        </main>
                    </div>
                </MemoryRouter>
            );
        },
    ],
    parameters: {
        docs: {
            description: {
                story: 'Success state shown after a user successfully registers and needs to verify their email.',
            },
        },
    },
};

// Error state - registration failed
export const RegistrationError = {
    decorators: [
        (Story) => {
            // Mock failed registration
            mockFetchResponse(false, 'Email already in use');
            
            return (
                <MemoryRouter initialEntries={['/register']}>
                    <div className="app-container">
                        <main>
                            <Story />
                        </main>
                    </div>
                </MemoryRouter>
            );
        },
    ],
    play: async ({ canvasElement }) => {
        // Simulate form submission to show error state
        const canvas = canvasElement;
        const nameField = canvas.querySelector('#name');
        const emailField = canvas.querySelector('#email');
        const passwordField = canvas.querySelector('#password');
        const confirmPasswordField = canvas.querySelector('#confirmPassword');
        const birthdateField = canvas.querySelector('#birthdate');
        const submitButton = canvas.querySelector('button[type="submit"]');
        
        // Fill out the form
        if (nameField) nameField.value = 'John Doe';
        if (emailField) emailField.value = 'existing@example.com';
        if (passwordField) passwordField.value = 'password123';
        if (confirmPasswordField) confirmPasswordField.value = 'password123';
        if (birthdateField) birthdateField.value = '1990-01-15';
        
        // Trigger form submission
        if (submitButton) {
            submitButton.click();
        }
    },
    parameters: {
        docs: {
            description: {
                story: 'Error state when registration fails (e.g., email already exists).',
            },
        },
    },
};

// Mobile view
export const MobileView = {
    decorators: [
        (Story) => (
            <MemoryRouter initialEntries={['/register']}>
                <div className="app-container">
                    <main>
                        <Story />
                    </main>
                </div>
            </MemoryRouter>
        ),
    ],
    parameters: {
        viewport: {
            defaultViewport: 'mobile1',
        },
        docs: {
            description: {
                story: 'Mobile responsive view of the registration form.',
            },
        },
    },
};