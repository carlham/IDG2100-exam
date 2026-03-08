//https://github.com/idg2100-2025/idg2100-2025-o2-carlham Carl with modifications

import { body, param } from 'express-validator';

//validators for quiz routes
export const createQuizValidator = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean'),
  body('feedbackType')
    .optional()
    .isIn(['immediate', 'end-of-quiz'])
    .withMessage('Feedback type must be either immediate or end-of-quiz'),
  body('coverImage')
    .optional()
    .isMongoId()
    .withMessage('Cover stimulus ID must be a valid MongoDB ID')
];

export const updateQuizValidator = [
  param('quizid')
    .isMongoId()
    .withMessage('Invalid quiz ID format'),
  body('title')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('published')
    .optional()
    .isBoolean()
    .withMessage('Published must be a boolean'),
  body('feedbackType')
    .optional()
    .isIn(['immediate', 'end-of-quiz'])
    .withMessage('Feedback type must be either immediate or end-of-quiz'),
  body('coverImage')
    .optional()
    .isMongoId()
    .withMessage('Cover stimulus ID must be a valid MongoDB ID')
];

export const quizValidator = [
  param('quizid')
    .isMongoId()
    .withMessage('Invalid quiz ID format')
];