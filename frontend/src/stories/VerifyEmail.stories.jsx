import VerifyEmail from "../components/VerifyEmail";
import { MemoryRouter } from 'react-router-dom';

// Mock fetch responses for different scenarios
const mockFetchResponse = (shouldSucceed, message, delay = 100) => {
    const originalFetch = window.fetch;
    
    window.fetch = (...args) => {
        // Only mock our verification endpoint
        if (args[0].includes('/api/auth/verify/')) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({
                        ok: shouldSucceed,
                        status: shouldSucceed ? 200 : 400,
                        text: () => Promise.resolve(JSON.stringify({
                            message: shouldSucceed ? message : undefined,
                            error: shouldSucceed ? undefined : message
                        }))
                    });
                }, delay);
            });
        }
        // For other requests, use original fetch
        return originalFetch(...args);
    };
    
    // Return cleanup function
    return () => {
        window.fetch = originalFetch;
    };
};

// Mock fetch for loading state (never resolves)
const mockLoadingFetch = () => {
    const originalFetch = window.fetch;
    
    window.fetch = (...args) => {
        // Only mock our verification endpoint
        if (args[0].includes('/api/auth/verify/')) {
            return new Promise(() => {}); // Never resolves to show loading state
        }
        // For other requests, use original fetch
        return originalFetch(...args);
    };
    
    return () => {
        window.fetch = originalFetch;
    };
};

export default {
    title: 'Components/VerifyEmail',
    component: VerifyEmail,
    parameters: {
        layout: 'padded',
    },
};


export const SuccessState = {
    decorators: [
        (Story) => {
            // Set up the mock before rendering
            mockFetchResponse(true, 'Email verified successfully. You can now log in.');
            return (
                <MemoryRouter initialEntries={['/verify-email?token=valid-token']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <VerifyEmail />
};

export const ErrorState = {
    decorators: [
        (Story) => {
            // Set up the mock before rendering
            mockFetchResponse(false, 'Invalid or expired verification token.');
            return (
                <MemoryRouter initialEntries={['/verify-email?token=invalid-token']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <VerifyEmail />
};

export const NoTokenError = {
    decorators: [
        (Story) => (
            <MemoryRouter initialEntries={['/verify-email']}>
                <Story />
            </MemoryRouter>
        ),
    ],
    render: () => <VerifyEmail />
};

export const ExpiredTokenError = {
    decorators: [
        (Story) => {
            // Set up the mock before rendering
            mockFetchResponse(false, 'Verification token has expired. Please request a new verification email.');
            return (
                <MemoryRouter initialEntries={['/verify-email?token=expired-token']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <VerifyEmail />
};