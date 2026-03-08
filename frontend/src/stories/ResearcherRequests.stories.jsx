import React from 'react';
import ResearcherRequests from '../components/ResearcherRequests';

// Mock the API calls
import { fetchPendingResearcherRequests, reviewResearcherRequest } from '../utils/api';

// Create a mock implementation
const mockPendingRequests = [
  {
    _id: '1',
    name: 'John Smith',
    email: 'john.smith@example.com',
    researcherRequest: {
      reason: 'I want to create educational content',
      credentials: 'PhD in Computer Science',
      createdAt: new Date('2025-05-20').toISOString()
    }
  },
  {
    _id: '2',
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    researcherRequest: {
      reason: 'I am a teacher and want to use this platform',
      credentials: 'Master in Education',
      createdAt: new Date('2025-05-22').toISOString()
    }
  }
];

// Mock the modules before the story
const mockFetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
window.fetch = mockFetch;

// Mock API functions manually since Jest is not available in Storybook
const mockApi = {
  fetchPendingResearcherRequests: () => Promise.resolve([]),
  reviewResearcherRequest: () => Promise.resolve({ success: true })
};

export default {
  title: 'Components/ResearcherRequests',
  component: ResearcherRequests,
  parameters: {
    layout: 'padded',
  },
};

export const WithPendingRequests = {
  render: () => <ResearcherRequests />
};

export const NoRequests = {
  render: () => <ResearcherRequests />
};

export const LoadingState = {
  render: () => <ResearcherRequests />
};

export const ErrorState = {
  render: () => <ResearcherRequests />
};
