import React from 'react';
import { MemoryRouter } from 'react-router-dom';

// Sample quiz data for published quizzes
const sampleQuizzes = [
  {
    _id: '1',
    title: 'Introduction to AI',
    description: 'Learn the basics of artificial intelligence and how it impacts our daily lives.',
    isPublished: true
  },
  {
    _id: '2',
    title: 'Machine Learning Fundamentals',
    description: 'Understand core concepts of machine learning including supervised and unsupervised learning.',
    isPublished: true
  },
  {
    _id: '3',
    title: 'Neural Networks Deep Dive',
    description: 'Explore the fascinating world of neural networks and deep learning algorithms.',
    isPublished: true
  }
];

// Simple component that shows published quizzes with take quiz buttons
const QuizListingStatic = ({ quizzes, loading, error }) => {
  const handleTakeQuiz = (quizId, quizTitle) => {
    console.log(`Taking quiz: ${quizTitle} (ID: ${quizId})`);
  };

  if (loading) {
    return <div className="loading">Loading quizzes...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  if (!quizzes || quizzes.length === 0) {
    return <div className="no-quizzes">No published quizzes available.</div>;
  }

  return (
    <div className="quiz-listing">
      <h1>Available Quizzes</h1>
      <div className="quiz-list">
        {quizzes.map(quiz => (
          <div key={quiz._id} className="quiz-card">
            <h3 className="quiz-title">{quiz.title}</h3>
            <p className="quiz-description">{quiz.description}</p>
            <button 
              className="take-quiz-btn"
              onClick={() => handleTakeQuiz(quiz._id, quiz.title)}
            >
              Take Quiz
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default {
  title: 'Components/QuizListing',
  component: QuizListingStatic,
  parameters: {
    layout: 'padded',
  },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
};

export const WithPublishedQuizzes = {
  args: {
    quizzes: sampleQuizzes
  }
};

export const NoQuizzes = {
  args: {
    quizzes: []
  }
};

export const LoadingState = {
  args: {
    loading: true
  }
};

export const ErrorState = {
  args: {
    error: 'Failed to load quizzes'
  }
};
