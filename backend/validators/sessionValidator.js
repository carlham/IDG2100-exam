//https://github.com/idg2100-2025/idg2100-2025-o2-carlham Carl with modifications

import { body, param } from 'express-validator';

//validators for session routes
export const createSessionValidator = [
  param('quizid')
    .isMongoId()
    .withMessage('Quiz ID must be a valid MongoDB ID'),
  body('demographic')
    .optional()
    .isObject()
    .withMessage('Demographic must be an object'),
  body('demographic.gender')
    .optional()
    .isString()
    .withMessage('Gender must be a string'),
  body('demographic.ageGroup')
    .optional()
    .isString()
    .withMessage('Age group must be a string'),
  body('demographic.familiarity')
    .optional()
    .isInt({ min: 1, max: 7 })
    .withMessage('Familiarity must be an number between 1 and 7'),
  body('deviceType')
    .optional()
    .isString()
    .withMessage('Device type must be a string'),
  body('status')
    .optional()
    .isIn(['incomplete', 'completed', 'abandoned'])
    .withMessage('Status must be either incomplete, completed or abandoned')
];

export const updateSessionValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid session ID format'),
  body('status')
    .optional()
    .isIn(['incomplete', 'completed'])
    .withMessage('Status must be either incomplete or completed'),
  body('demographic')
    .optional()
    .isObject()
    .withMessage('Demographic must be an object'),
  body('deviceType')
    .optional()
    .isString()
    .withMessage('Device type must be a string')
];

export const submitAnswerValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid session ID format'),
  body('questionId')
    .notEmpty()
    .withMessage('Question ID is required'),
  body('choice')
    .notEmpty()
    .withMessage('Answer choice is required'),
  body('timeTaken')
    .optional()
    .isNumeric()
    .withMessage('Time taken must be a number')
];

export const sessionValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid session ID format')
];