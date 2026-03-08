import React from 'react';
import UserManagement from '../components/UserManagement';

// Mock the API calls - remove Jest dependency
const mockApi = {
  searchUsers: () => Promise.resolve([]),
  updateUserBanStatus: () => Promise.resolve({ success: true })
};

// Sample user data
const sampleUsers = [
  {
    _id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    role: 'user',
    isBanned: false,
    createdAt: '2025-01-15T12:00:00Z'
  },
  {
    _id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    role: 'researcher',
    isBanned: false,
    createdAt: '2025-02-20T10:30:00Z'
  },
  {
    _id: '3',
    name: 'Bob Johnson',
    email: 'bob.johnson@example.com',
    role: 'user',
    isBanned: true,
    createdAt: '2025-03-10T09:15:00Z'
  }
];

export default {
  title: 'Components/UserManagement',
  component: UserManagement,
  parameters: {
    layout: 'padded',
  },
};

export const Initial = {
  render: () => <UserManagement />
};
