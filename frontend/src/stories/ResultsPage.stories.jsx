import ResultsPage from '../pages/ResultsPage';
import { MemoryRouter } from 'react-router-dom';

const mockFetchQuizResults = (shouldSucceed, data, delay = 100) => {
    const originalFetch = window.fetch;

    window.fetch = (...args) => {
        const url = args[0];
        console.log('Fetch called with URL:', url); // Debug log
        
        // Match the exact pattern that fetchQuizResults uses: /sessions/{sessionId}/results
        if (url.includes('/sessions/') && url.includes('/results')) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    if (shouldSucceed) {
                        resolve({
                            ok: true,
                            status: 200,
                            json: () => Promise.resolve(data)
                        });
                    } else {
                        resolve({
                            ok: false,
                            status: 404,
                            json: () => Promise.resolve({ error: 'Quiz results not found' })
                        });
                    }
                }, delay);
            });
        }

        // Mock email sending endpoint: /sessions/{sessionId}/results/email
        if (url.includes('/sessions/') && url.includes('/results/email')) {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({
                        ok: true,
                        status: 200,
                        json: () => Promise.resolve({ success: true })
                    });
                }, 500);
            });
        }
        
        // For other requests, use original fetch
        return originalFetch(...args);
    };
    
    return () => {
        window.fetch = originalFetch;
    };
};

const mockLoadingState = () => {
    const originalFetch = window.fetch;

    window.fetch = (...args) => {
        const url = args[0];
        if (url.includes('/sessions/') && url.includes('/results')) {
            return new Promise(() => {}); // Never resolve
        }
        return originalFetch(...args);
    };
    
    return () => {
        window.fetch = originalFetch;
    };
};

// Sample data with correct structure
const sampleResults = {
    correctAnswers: 8,
    totalQuestions: 10,
    percentageScore: 80,
    performanceRelativeAll: "You performed better than 65% of all quiz takers",
    performanceRelativeCategory: "You performed better than 72% of people in your age group"
};

const excellentResults = {
    correctAnswers: 10,
    totalQuestions: 10,
    percentageScore: 100,
    performanceRelativeAll: "You performed better than 95% of all quiz takers",
    performanceRelativeCategory: "You performed better than 98% of people in your age group"
};

const poorResults = {
    correctAnswers: 2,
    totalQuestions: 10,
    percentageScore: 20,
    performanceRelativeAll: "You performed better than 15% of all quiz takers",
    performanceRelativeCategory: "You performed better than 12% of people in your age group"
};

const resultsWithoutComparison = {
    correctAnswers: 7,
    totalQuestions: 10,
    percentageScore: 70
};

export default {
    title: 'Pages/ResultsPage',
    component: ResultsPage,
    parameters: {
        layout: 'padded',
    },
};

export const LoadingState = {
    decorators: [
        (Story) => {
            mockLoadingState();
            return (
                <MemoryRouter initialEntries={['/results/session123']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResultsPage />
};

export const GoodResults = {
    decorators: [
        (Story) => {
            mockFetchQuizResults(true, sampleResults);
            return (
                <MemoryRouter initialEntries={['/results/session123']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResultsPage />
};

export const ExcellentResults = {
    decorators: [
        (Story) => {
            mockFetchQuizResults(true, excellentResults);
            return (
                <MemoryRouter initialEntries={['/results/session456']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResultsPage />
};

export const PoorResults = {
    decorators: [
        (Story) => {
            mockFetchQuizResults(true, poorResults);
            return (
                <MemoryRouter initialEntries={['/results/session789']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResultsPage />
};

export const ResultsWithoutComparison = {
    decorators: [
        (Story) => {
            mockFetchQuizResults(true, resultsWithoutComparison);
            return (
                <MemoryRouter initialEntries={['/results/session999']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResultsPage />
};

export const ErrorState = {
    decorators: [
        (Story) => {
            mockFetchQuizResults(false, null);
            return (
                <MemoryRouter initialEntries={['/results/invalid-session']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResultsPage />
};

export const NoResultsFound = {
    decorators: [
        (Story) => {
            const originalFetch = window.fetch;
            window.fetch = (...args) => {
                const url = args[0];
                if (url.includes('/sessions/') && url.includes('/results')) {
                    return Promise.resolve({
                        ok: true,
                        status: 200,
                        json: () => Promise.resolve(null)
                    });
                }
                return originalFetch(...args);
            };
            
            return (
                <MemoryRouter initialEntries={['/results/empty-session']}>
                    <Story />
                </MemoryRouter>
            );
        },
    ],
    render: () => <ResultsPage />
};