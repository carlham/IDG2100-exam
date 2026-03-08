//taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham with modifications

import express from "express";
import { 
  getAllSessions, 
  createSession,
  getSessionQuestion,
  submitQuestionAnswer,
  submitDemographics,
  getSessionResults,
  getSessionDetails,
  sendSessionResultsEmail,
  getQuizParticipationCounts
} from "../controllers/sessionController.js";
import { createSessionValidator, sessionValidator } from "../validators/sessionValidator.js";
import checkValidationResult from "../middleware/validationResultMiddleware.js";

const sessionRouter = express.Router();


/**
 * @swagger
 * components:
 *   schemas:
 *     Session:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "60d5ecb74f58ab12345"
 *         quizId:
 *           type: string
 *           example: "60d5ecb74f58ab54321"
 *         demographic:
 *           type: object
 *           properties:
 *             gender:
 *               type: string
 *               example: "female"
 *             ageGroup:
 *               type: string
 *               example: "18-25"
 *             aiFamiliarity:
 *               type: string
 *               example: "intermediate"
 *         deviceType:
 *           type: string
 *           example: "desktop"
 *         status:
 *           type: string
 *           example: "completed"
 *         score:
 *           type: number
 *           example: 85
 *     SessionRequest:
 *       type: object
 *       properties:
 *         choice:
 *           type: string
 *           example: "A"
 *         timeTaken:
 *           type: number
 *           example: 15.5
 *         gender:
 *           type: string
 *           example: "female"
 *         ageGroup:
 *           type: string
 *           example: "18-25"
 *         aiFamiliarity:
 *           type: string
 *           example: "intermediate"
 *         email:
 *           type: string
 *           format: email
 *           example: "user@example.com"
 *         deviceType:
 *           type: string
 *           example: "desktop"
 */

/**
 * @swagger
 * /api/sessions:
 *   get:
 *     summary: Get all sessions
 *     tags: [Sessions]
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Session'
 */
sessionRouter.get("/", getAllSessions);

/**
 * @swagger
 * /api/sessions/start/{quizid}:
 *   post:
 *     summary: Start a new quiz session
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: quizid
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SessionRequest'
 *     responses:
 *       201:
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Session'
 *       404:
 *         description: Quiz not found
 */
sessionRouter.post("/start/:quizid", createSessionValidator, checkValidationResult, createSession);

/**
 * @swagger
 * /api/sessions/{sessionId}/questions/{questionId}:
 *   get:
 *     summary: Get question for session
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Question'
 *       404:
 *         description: Session or question not found
 */
sessionRouter.get("/:sessionId/questions/:questionId", getSessionQuestion);

/**
 * @swagger
 * /api/sessions/{sessionId}/questions/{questionId}/answer:
 *   post:
 *     summary: Submit answer for question
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: questionId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SessionRequest'
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 correct:
 *                   type: boolean
 *       404:
 *         description: Session or question not found
 */
sessionRouter.post("/:sessionId/questions/:questionId/answer", submitQuestionAnswer);

/**
 * @swagger
 * /api/sessions/{sessionId}/demographics:
 *   post:
 *     summary: Submit demographic data
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SessionRequest'
 *     responses:
 *       200:
 *         description: Demographics submitted
 *       404:
 *         description: Session not found
 */
sessionRouter.post("/:sessionId/demographics", submitDemographics);

/**
 * @swagger
 * /api/sessions/{sessionId}/results:
 *   get:
 *     summary: Get session results
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Session'
 *       404:
 *         description: Session not found
 */
sessionRouter.get("/:sessionId/results", getSessionResults);

/**
 * @swagger
 * /api/sessions/{sessionId}/results/email:
 *   post:
 *     summary: Send session results via email
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SessionRequest'
 *     responses:
 *       200:
 *         description: Email sent
 *       404:
 *         description: Session not found
 */
sessionRouter.post("/:sessionId/results/email", sendSessionResultsEmail);

/**
 * @swagger
 * /api/sessions/{sessionId}/details:
 *   get:
 *     summary: Get session details
 *     tags: [Sessions]
 *     parameters:
 *       - in: path
 *         name: sessionId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Session'
 *       404:
 *         description: Session not found
 */
sessionRouter.get("/:sessionId/details", getSessionDetails);


/**  
  * @swagger
  * /api/sessions/analytics/quiz-participation:
  *   get:
  *     summary: Get quiz participation counts
  *     tags: [Sessions]
  *     responses:
  *       200:
  *         content:
  *           application/json:
  *             schema:
  *               type: object
  *               properties:
  *                 quizId:
  *                   type: string
  *                 participationCount:
  *                   type: number
*/
sessionRouter.get("/analytics/quiz-participation", getQuizParticipationCounts);

export default sessionRouter;