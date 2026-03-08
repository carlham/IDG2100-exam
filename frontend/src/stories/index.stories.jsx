import React from 'react';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * This is the main introduction page for the Storybook.
 * It provides an overview of the components available in the project.
 */
export default {
  title: 'Introduction',
  parameters: {
    viewMode: 'docs',
    previewTabs: { 
      canvas: { hidden: true } 
    },
  },
};

export const Introduction = () => {
  return (
    <ThemeProvider>
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <h1>AI Literacy Quiz App Component Library</h1>
        
        <p>
          Welcome to the component library for the AI Literacy Quiz application.
          This Storybook contains all the reusable components that make up the user interface.
        </p>

        <h2>Component Categories</h2>
        
        <h3>Layout Components</h3>
        <ul>
          <li><strong>Header</strong> - The main navigation header with login/logout functionality</li>
          <li><strong>Footer</strong> - The site footer with project information</li>
        </ul>
        
        <h3>User-Related Components</h3>
        <ul>
          <li><strong>UserProfile</strong> - Displays user information and settings</li>
          <li><strong>UserManagement</strong> - Admin tool for managing users</li>
          <li><strong>ResearcherRequestForm</strong> - Form for requesting educator status</li>
          <li><strong>ResearcherRequests</strong> - Admin view of educator requests</li>
          <li><strong>VerifyEmail</strong> - Email verification component</li>
        </ul>
        
        <h3>Quiz-Related Components</h3>
        <ul>
          <li><strong>EducatorQuizzes</strong> - Displays quizzes created by a specific educator</li>
        </ul>
        
        <h3>Administrative Components</h3>
        <ul>
          <li><strong>PlatformAnalytics</strong> - Analytics dashboard for administrators</li>
        </ul>
        
        <h3>UI Components</h3>
        <ul>
          <li><strong>ThemeToggle</strong> - Toggle between light and dark themes</li>
        </ul>
        
        <h2>Using This Storybook</h2>
        <p>
          Each component has its own stories that demonstrate different states and variations.
          Use the sidebar to navigate between components and their stories.
        </p>
        
        <p>
          The controls panel allows you to modify props and see how components respond.
          This is useful for testing and developing new features.
        </p>
      </div>
    </ThemeProvider>
  );
};
