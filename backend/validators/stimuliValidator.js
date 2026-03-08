//https://github.com/idg2100-2025/idg2100-2025-o2-carlham Carl with modifications

import { body, param } from 'express-validator';


//deprecated and not used, but kept
export const createStimulusValidator = [
  body('type')
    .isIn(['text', 'image', 'audio', 'video'])
    .withMessage('Type must be one of: text, image, audio, video'),
    
  //conditional validation for text stimuli
  body('content')
    .if(body('type').equals('text'))
    .notEmpty()
    .withMessage('Content is required for text stimuli'),
  body('isAiGenerated')
    .optional()
    .isBoolean()
    .withMessage('isAiGenerated must be a boolean'),
  body('name')
    .optional()
    .isLength({ min: 1, max: 100 })
    .withMessage('Name must be between 1 and 100 characters'),
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
];

//validator for stimulus routes
export const stimulusValidator = [
  param('id')
    .isMongoId()
    .withMessage('Invalid stimulus ID format')
];