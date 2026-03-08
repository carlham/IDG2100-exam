//taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham with modifications

import express from "express";
import authMiddleware from "../middleware/authMiddleware.js"; //auth middleware to simulate authentication for routes that would need it in the future
import { requireResearcherOrAdmin } from "../middleware/roleMiddleware.js"; // Role-based access control
import checkValidationResult from "../middleware/validationResultMiddleware.js";
import { getAllQuizzes, getQuestionsForQuiz, getQuestionByIdInQuiz, getQuizById, createQuiz, updateQuiz, deleteQuiz, getQuizAnalytics } from "../controllers/quizController.js";
import { createQuizValidator, updateQuizValidator, quizValidator } from "../validators/quizValidator.js";
import { questionValidator, getQuestionsValidator } from "../validators/questionValidator.js";

const quizRouter = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Quiz:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64a1b2c3d4e5f6789abcdef0"
 *         title:
 *           type: string
 *           example: "Introduction to Biology"
 *         author:
 *           type: string
 *           example: "64a1b2c3d4e5f6789abcdef1"
 *         description:
 *           type: string
 *           example: "A basic quiz about biology concepts"
 *         published:
 *           type: boolean
 *           example: true
 *         feedbackType:
 *           type: string
 *           enum: [immediate, end-of-quiz]
 *           example: "immediate"
 *     Question:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64a1b2c3d4e5f6789abcdef2"
 *         text:
 *           type: string
 *           example: "What is the basic unit of life?"
 *         type:
 *           type: string
 *           enum: [identification, comparison]
 *           example: "identification"
 *         options:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               text:
 *                 type: string
 *                 example: "Cell"
 *               isCorrect:
 *                 type: boolean
 *                 example: true
 *     QuizRequest:
 *       type: object
 *       required: [title]
 *       properties:
 *         title:
 *           type: string
 *           example: "Introduction to Biology"
 *         description:
 *           type: string
 *           example: "A basic quiz about biology concepts"
 *         published:
 *           type: boolean
 *           example: false
 *         feedbackType:
 *           type: string
 *           enum: [immediate, end-of-quiz]
 *           example: "immediate"
 */

/**
 * @swagger
 * /api/quizzes:
 *   get:
 *     summary: Get all quizzes
 *     tags: [Quizzes]
 *     responses:
 *       200:
 *         description: List of quizzes retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Quiz'
 *       500:
 *         description: Server error
 */
quizRouter.get("/", getAllQuizzes);

/**
 * @swagger
 * /api/quizzes/{quizid}/question/{questionid}:
 *   get:
 *     summary: Get specific question in quiz
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: quizid
 *         required: true
 *         schema:
 *           type: string
 *         description: Quiz ID
 *       - in: path
 *         name: questionid
 *         required: true
 *         schema:
 *           type: string
 *         description: Question ID
 *     responses:
 *       200:
 *         description: Question retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Question'
 *       404:
 *         description: Quiz or question not found
 *       500:
 *         description: Server error
 */
quizRouter.get("/:quizid/question/:questionid",  questionValidator, checkValidationResult, getQuestionByIdInQuiz);

/**
 * @swagger
 * /api/quizzes/{quizid}/questions:
 *   get:
 *     summary: Get all questions for a quiz
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: quizid
 *         required: true
 *         schema:
 *           type: string
 *         description: Quiz ID
 *     responses:
 *       200:
 *         description: Questions retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Question'
 *       404:
 *         description: Quiz not found
 *       500:
 *         description: Server error
 */
quizRouter.get("/:quizid/questions", getQuestionsValidator, checkValidationResult, getQuestionsForQuiz);

/**
 * @swagger
 * /api/quizzes/{quizid}:
 *   get:
 *     summary: Get quiz by ID
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: quizid
 *         required: true
 *         schema:
 *           type: string
 *         description: Quiz ID
 *     responses:
 *       200:
 *         description: Quiz retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
 *       404:
 *         description: Quiz not found
 *       500:
 *         description: Server error
 */
quizRouter.get("/:quizid", quizValidator, checkValidationResult, getQuizById);

/**
 * @swagger
 * /api/quizzes/{quizid}/analytics:
 *   get:
 *     summary: Get analytics for a specific quiz
 *     tags: [Quizzes]
 *     parameters:
 *       - in: path
 *         name: quizid
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Quiz analytics data
 *       404:
 *         description: Quiz not found
 */
quizRouter.get("/:quizid/analytics", quizValidator, checkValidationResult, getQuizAnalytics);

/**
 * @swagger
 * /api/quizzes:
 *   post:
 *     summary: Create a new quiz
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateQuizRequest'
 *     responses:
 *       201:
 *         description: Quiz created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
quizRouter.post("/", authMiddleware, requireResearcherOrAdmin, createQuizValidator, checkValidationResult, createQuiz);

/**
 * @swagger
 * /api/quizzes/{quizid}:
 *   patch:
 *     summary: Update quiz
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizid
 *         required: true
 *         schema:
 *           type: string
 *         description: Quiz ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateQuizRequest'
 *     responses:
 *       200:
 *         description: Quiz updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Quiz'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Quiz not found
 *       500:
 *         description: Server error
 */
quizRouter.patch("/:quizid", authMiddleware, requireResearcherOrAdmin, updateQuizValidator, checkValidationResult, updateQuiz);

/**
 * @swagger
 * /api/quizzes/{quizid}:
 *   delete:
 *     summary: Delete quiz
 *     tags: [Quizzes]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: quizid
 *         required: true
 *         schema:
 *           type: string
 *         description: Quiz ID
 *     responses:
 *       200:
 *         description: Quiz deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Quiz not found
 *       500:
 *         description: Server error
 */
quizRouter.delete("/:quizid", authMiddleware, requireResearcherOrAdmin, quizValidator, checkValidationResult, deleteQuiz);

export default quizRouter;