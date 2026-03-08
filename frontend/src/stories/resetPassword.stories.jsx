import ResetPassword from "../pages/resetPassword";
import { MemoryRouter } from 'react-router-dom';

// Mock the resetPassword API function
const mockResetPassword = (shouldSucceed, delay = 100) => {
    const originalFetch = window.fetch;
    
    window.fetch = (...args) => {
        const url = args[0];
        
        // Mock the reset password endpoint: /auth/reset-password/{token}
        if (url.includes('/auth/reset-password/')) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    if (shouldSucceed) {
                        resolve({
                            ok: true,
                            status: 200,
                            json: () => Promise.resolve({
                                message: "Password has been reset successfully. You can now log in with your new password."
                            })
                        });
                    } else {
                        resolve({
                            ok: false,
                            status: 400,
                            json: () => Promise.resolve({
                                error: "Invalid or expired reset token."
                            })
                        });
                    }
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

// Mock loading state (never resolves)
const mockLoadingState = () => {
    const originalFetch = window.fetch;
    
    window.fetch = (...args) => {
        const url = args[0];
        if (url.includes('/auth/reset-password/')) {
            return new Promise(() => {}); // Never resolves
        }
        return originalFetch(...args);
    };
    
    return () => {
        window.fetch = originalFetch;
    };
};

export default {
    title: 'Pages/ResetPassword',
    component: ResetPassword,
    parameters: {
        layout: 'padded',
    },
};

export const Default = {
    decorators: [
        (Story) => (
            <MemoryRouter initialEntries={['/reset-password?token=valid-reset-token-123']}>
                <Story />
            </MemoryRouter>
        ),
    ],
    render: () => <ResetPassword />
};

export const ValidToken = {
    decorators: [
        (Story) => (
            <MemoryRouter initialEntries={['/reset-password?token=valid-reset-token-123']}>
                <Story />
            </MemoryRouter>
        ),
    ],
    render: () => <ResetPassword />
};

export const NoToken = {
    decorators: [
        (Story) => (
            <MemoryRouter initialEntries={['/reset-password']}>
                <Story />
            </MemoryRouter>
        ),
    ],
    render: () => <ResetPassword />
};

export const InvalidToken = {
    decorators: [
        (Story) => (
            <MemoryRouter initialEntries={['/reset-password?token=invalid-token']}>
                <Story />
            </MemoryRouter>
        ),
    ],
    render: () => <ResetPassword />
};

export const LoadingState = {
    decorators: [
        (Story) => {
            mockLoadingState();
            return (
                <MemoryRouter initialEntries={['/reset-password?token=loading-token']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResetPassword />
};

export const SuccessfulReset = {
    decorators: [
        (Story) => {
            mockResetPassword(true);
            return (
                <MemoryRouter initialEntries={['/reset-password?token=success-token']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResetPassword />
};

export const FailedReset = {
    decorators: [
        (Story) => {
            mockResetPassword(false);
            return (
                <MemoryRouter initialEntries={['/reset-password?token=expired-token']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResetPassword />
};

export const ExpiredToken = {
    decorators: [
        (Story) => {
            const originalFetch = window.fetch;
            window.fetch = (...args) => {
                const url = args[0];
                if (url.includes('/auth/reset-password/')) {
                    return Promise.resolve({
                        ok: false,
                        status: 400,
                        json: () => Promise.resolve({
                            error: "Reset token has expired. Please request a new password reset."
                        })
                    });
                }
                return originalFetch(...args);
            };
            
            return (
                <MemoryRouter initialEntries={['/reset-password?token=expired-token-456']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResetPassword />
};

export const NetworkError = {
    decorators: [
        (Story) => {
            const originalFetch = window.fetch;
            window.fetch = (...args) => {
                const url = args[0];
                if (url.includes('/auth/reset-password/')) {
                    return Promise.reject(new Error("Network error"));
                }
                return originalFetch(...args);
            };
            
            return (
                <MemoryRouter initialEntries={['/reset-password?token=network-error-token']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResetPassword />
};