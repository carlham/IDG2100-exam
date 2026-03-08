//https://github.com/idg2100-2025/idg2100-2025-o2-carlham Carl with modifications

import { body, param } from "express-validator";

//validators for question routes
export const addQuestionValidator = [
  param("quizid").isMongoId().withMessage("Invalid quiz ID format"),

  body("text")
    .notEmpty()
    .withMessage("Question text is required")
    .isLength({ max: 500 })
    .withMessage("Question text cannot exceed 500 characters"),

  body("type")
    .isIn(["identification", "comparison"])
    .withMessage("Question type must be either identification or comparison"),

  body("stimuli")
    .isArray({ min: 1 })
    .withMessage("At least one stimulus is required"),

  body("stimuli.*.id")
    .isMongoId()
    .withMessage("All stimulus IDs must be valid MongoDB IDs"),

  body("stimuli.*.label").custom((value, { req }) => {
    //only require labels for comparison questions
    if (req.body.type === "comparison" && !value) {
      throw new Error(
        'Each stimulus must have a label (e.g., "A" or "B") for comparison questions'
      );
    }
    return true;
  }),

  body("options")
    .isArray({ min: 2 })
    .withMessage("At least two options are required"),

  body("options.*.text").notEmpty().withMessage("Option text is required"),

  body("options.*.isCorrect")
    .isBoolean()
    .withMessage("Option isCorrect must be a boolean"),

  body("correctAnswer")
    .notEmpty()
    .withMessage("Correct answer is required")
    .custom((value, { req }) => {
      //check if correctAnswer matches any option text
      if (!req.body.options || !Array.isArray(req.body.options)) {
        return false;
      }
      return req.body.options.some((option) => option.text === value);
    })
    .withMessage("Correct answer must match one of the option texts"),

  body().custom((body) => {
    //ensure exactly one option is marked as correct
    if (!body.options || !Array.isArray(body.options)) {
      return true;
    }

    const correctCount = body.options.filter((opt) => opt.isCorrect).length;
    if (correctCount !== 1) {
      throw new Error("Exactly one option must be marked as correct");
    }

    //ensure the correctAnswer matches the option marked as correct
    const correctOption = body.options.find((opt) => opt.isCorrect);
    if (correctOption && correctOption.text !== body.correctAnswer) {
      throw new Error(
        "The correctAnswer must match the text of the option marked as isCorrect"
      );
    }

    return true;
  }),
  body("explanation.text")
    .optional()
    .isObject()
    .withMessage("Explanation must be an object"),
  body("explanation.additional")
    .optional()
    .isString()
    .withMessage("Additional explanation must be a string"),
];

export const updateQuestionValidator = [
  param("quizid").isMongoId().withMessage("Invalid quiz ID format"),

  param("questionid").notEmpty().withMessage("Question ID is required"),

  body("text")
    .optional()
    .isLength({ min: 1, max: 500 })
    .withMessage("Question text must be between 1 and 500 characters"),

  body("type")
    .optional()
    .isIn(["identification", "comparison"])
    .withMessage("Question type must be either identification or comparison"),

  body("stimuli")
    .optional()
    .isArray({ min: 1 })
    .withMessage("At least one stimulus is required"),

  body("stimuli.*.id")
    .optional()
    .isMongoId()
    .withMessage("All stimulus IDs must be valid MongoDB IDs"),

  body("stimuli.*.label")
    .optional()
    .custom((value, { req }) => {
      if (req.body.type === "comparison" && !value) {
        throw new Error(
          "Each stimulus must have a label for comparison questions"
        );
      }
      return true;
    }),

  body("options")
    .optional()
    .isArray({ min: 2 })
    .withMessage("At least two options are required"),

  body("correctAnswer")
    .optional()
    .custom((value, { req }) => {
      if (!req.body.options || !Array.isArray(req.body.options)) {
        return true; //skip validation if options not provided
      }
      return req.body.options.some((option) => option.text === value);
    })
    .withMessage("Correct answer must match one of the option texts"),
];

export const questionValidator = [
  param("quizid").isMongoId().withMessage("Invalid quiz ID format"),

  param("questionid").notEmpty().withMessage("Question ID is required"),
];

//new validator for getting all questions for a quiz
export const getQuestionsValidator = [
  param("quizid").isMongoId().withMessage("Invalid quiz ID format")
];
