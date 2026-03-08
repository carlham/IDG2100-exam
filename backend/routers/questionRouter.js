import express from "express";
import authMiddleware from "../middleware/authMiddleware.js"; //auth middleware to simulate authentication for routes that would need it in the future
import { requireResearcherOrAdmin } from "../middleware/roleMiddleware.js"; // Role-based access control
import { addQuestionToQuiz, updateQuestionInQuiz, deleteQuestionInQuiz } from "../controllers/questionController.js";
import { addQuestionValidator, updateQuestionValidator, questionValidator } from "../validators/questionValidator.js";
import checkValidationResult from "../middleware/validationResultMiddleware.js";

const questionRouter = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     QuestionRequest:
 *       type: object
 *       required:
 *         - text
 *         - type
 *       properties:
 *         text:
 *           type: string
 *           example: "Is this image AI-generated?"
 *         type:
 *           type: string
 *           enum: [identification, comparison]
 *           example: "identification"
 *         stimuli:
 *           type: array
 *           description: Array of stimulus objects
 *         options:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *                 example: "Yes"
 *               isCorrect:
 *                 type: boolean
 *                 example: true
 *         correctAnswer:
 *           type: string
 *           example: "Yes"
 *         explanation:
 *           type: object
 *           properties:
 *             text:
 *               type: string
 *               example: "This image shows typical AI generation artifacts"
 */

/**
 * @swagger
 * /api/questions/{quizid}/questions:
 *   post:
 *     summary: Add question to quiz
 *     tags: [Questions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: quizid
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/QuestionRequest'
 *     responses:
 *       201:
 *         description: Question added successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
questionRouter.post("/:quizid/questions", checkValidationResult, authMiddleware, requireResearcherOrAdmin, addQuestionValidator, addQuestionToQuiz);

/**
 * @swagger
 * /api/questions/{quizid}/question/{questionid}:
 *   patch:
 *     summary: Update question in quiz
 *     tags: [Questions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: quizid
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: questionid
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/QuestionRequest'
 *     responses:
 *       200:
 *         description: Question updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
questionRouter.patch("/:quizid/question/:questionid", checkValidationResult, authMiddleware, requireResearcherOrAdmin, updateQuestionValidator, updateQuestionInQuiz);

/**
 * @swagger
 * /api/questions/{quizid}/question/{questionid}:
 *   delete:
 *     summary: Delete question from quiz
 *     tags: [Questions]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: quizid
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *       - name: questionid
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Question deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Question not found
 */
questionRouter.delete("/:quizid/question/:questionid", checkValidationResult, authMiddleware, requireResearcherOrAdmin, questionValidator, deleteQuestionInQuiz);

export default questionRouter;