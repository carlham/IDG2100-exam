import React from 'react';
import UserProfile from '../components/UserProfile';

export default {
  title: 'Components/UserProfile',
  component: UserProfile,
  parameters: {
    layout: 'padded',
  },
};

export const RegularUser = {
  args: {
    user: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'user',
      researcherRequest: null
    }
  }
};

export const UserWithPendingRequest = {
  args: {
    user: {
      name: 'John Doe',
      email: 'john.doe@example.com',
      role: 'user',
      researcherRequest: {
        status: 'pending',
        reason: 'I want to create educational quizzes',
        credentials: 'PhD in Education'
      }
    }
  }
};

export const EducatorUser = {
  args: {
    user: {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      role: 'researcher',
      researcherRequest: null
    }
  }
};
