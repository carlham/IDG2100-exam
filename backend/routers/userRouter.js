import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getAllUsers, getUserById, requestResearcher, deleteCurrentUser, getQuizByUserId, getPendingResearcherRequests, reviewResearcherRequest, getEducators, getEducatorDetails } from "../controllers/userController.js";
import { getProfile } from '../controllers/authController.js';
import { userValidator } from "../validators/userValidator.js";
//import { getUserById } from "../services/authService.js";

const userRouter = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "64a1b2c3d4e5f6789abcdef0"
 *         name:
 *           type: string
 *           example: "John Doe"
 *         email:
 *           type: string
 *           example: "john.doe@example.com"
 *         role:
 *           type: string
 *           enum: [admin, researcher, user]
 *           example: "user"
 *         institution:
 *           type: string
 *           example: "NTNU"
 *     ResearcherRequest:
 *       type: object
 *       required: [reason, credentials]
 *       properties:
 *         reason:
 *           type: string
 *           example: "I want to conduct educational research on quiz effectiveness"
 *         credentials:
 *           type: string
 *           example: "PhD in Education from NTNU"
 *     RequestReview:
 *       type: object
 *       required: [action]
 *       properties:
 *         action:
 *           type: string
 *           enum: [approve, reject]
 *           example: "approve"
 */

/**
 * @swagger
 * /api/users/profile:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200:
 *         description: User profile
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 */
userRouter.get('/profile', authMiddleware, getProfile);

/**
 * @swagger
 * /api/users/educators:
 *   get:
 *     summary: Get list of educators
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: List of educators
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
userRouter.get('/educators', getEducators);

/**
 * @swagger
 * /api/users/educators/{educatorId}:
 *   get:
 *     summary: Get educator details
 *     tags: [Users]
 *     parameters:
 *       - name: educatorId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Educator details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: Educator not found
 */
userRouter.get('/educators/:educatorId', getEducatorDetails);

/**
 * @swagger
 * /api/users/request-researcher:
 *   post:
 *     summary: Request researcher role
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResearcherRequest'
 *     responses:
 *       200:
 *         description: Request submitted
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
userRouter.post('/request-researcher', authMiddleware, requestResearcher);

/**
 * @swagger
 * /api/users/researcher-requests:
 *   get:
 *     summary: Get pending researcher requests (Admin only)
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Pending requests
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 *       401:
 *         description: Unauthorized
 */
userRouter.get('/researcher-requests', authMiddleware, getPendingResearcherRequests);

/**
 * @swagger
 * /api/users/researcher-requests/{userId}/review:
 *   post:
 *     summary: Review researcher request (Admin only)
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - name: userId
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RequestReview'
 *     responses:
 *       200:
 *         description: Request reviewed
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Request not found
 */
userRouter.post('/researcher-requests/:userId/review', authMiddleware, reviewResearcherRequest);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
userRouter.get("/", userValidator, getAllUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: User not found
 */
userRouter.get("/:id", userValidator, getUserById);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete user account
 *     tags: [Users]
 *     security: [{ BearerAuth: [] }]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User deleted
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
userRouter.delete("/delete", authMiddleware, deleteCurrentUser);

/**
 * @swagger
 * /api/users/{id}/quizzes:
 *   get:
 *     summary: Get quizzes by user ID
 *     tags: [Users]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: User quizzes
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *       404:
 *         description: User not found
 */
userRouter.get("/:id/quizzes", getQuizByUserId);

export default userRouter;