//taken from https://github.com/idg2100-2025/idg2100-2025-o2-carlham with modifications

import express from "express";
import authMiddleware from "../middleware/authMiddleware.js"; //auth middleware to simulate authentication for routes that would need it in the future
import { requireResearcherOrAdmin } from "../middleware/roleMiddleware.js"; // Role-based access control
import { getAllStimuli, getStimulusById, createStimulus, deleteStimulus, getStimuliFile, updateStimulus } from "../controllers/stimuliController.js";
import { stimulusValidator } from "../validators/stimuliValidator.js";
import checkValidationResult from "../middleware/validationResultMiddleware.js";

const stimuliRouter = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Stimulus:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: "60d5ecb74f58ab12345"
 *         type:
 *           type: string
 *           enum: [image, audio, video, text]
 *           example: "image"
 *         filePath:
 *           type: string
 *           example: "/uploads/stimuli/image.jpg"
 *         content:
 *           type: string
 *           example: "Sample text content"
 *         contentType:
 *           type: string
 *           example: "image/jpeg"
 *         isAiGenerated:
 *           type: boolean
 *           example: false
 *         name:
 *           type: string
 *           example: "Sample Image"
 *         description:
 *           type: string
 *           example: "A sample stimulus image"
 *     StimulusRequest:
 *       type: object
 *       required:
 *         - type
 *         - contentType
 *         - isAiGenerated
 *       properties:
 *         type:
 *           type: string
 *           enum: [image, audio, video, text]
 *           example: "image"
 *         filePath:
 *           type: string
 *           example: "/uploads/stimuli/image.jpg"
 *         content:
 *           type: string
 *           example: "Text content for text stimuli"
 *         contentType:
 *           type: string
 *           example: "image/jpeg"
 *         isAiGenerated:
 *           type: boolean
 *           example: false
 *         name:
 *           type: string
 *           example: "Sample Stimulus"
 *         description:
 *           type: string
 *           example: "A sample stimulus for testing"
 */

/**
 * @swagger
 * /api/stimuli:
 *   get:
 *     summary: Get all stimuli
 *     tags: [Stimuli]
 *     responses:
 *       200:
 *         description: List of stimuli retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Stimulus'
 *       500:
 *         description: Server error
 */
stimuliRouter.get("/", getAllStimuli);

/**
 * @swagger
 * /api/stimuli:
 *   post:
 *     summary: Create a new stimulus
 *     tags: [Stimuli]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateStimulusRequest'
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               type:
 *                 type: string
 *                 enum: [image, audio, video, text]
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Media file (for non-text stimuli)
 *               content:
 *                 type: string
 *                 description: Text content (for text stimuli)
 *               contentType:
 *                 type: string
 *               isAiGenerated:
 *                 type: boolean
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Stimulus created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Stimulus'
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
stimuliRouter.post("/", authMiddleware, requireResearcherOrAdmin, checkValidationResult, createStimulus);

/**
 * @swagger
 * /api/stimuli/{id}:
 *   get:
 *     summary: Get stimulus by ID
 *     tags: [Stimuli]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Stimulus ID
 *     responses:
 *       200:
 *         description: Stimulus retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Stimulus'
 *       404:
 *         description: Stimulus not found
 *       500:
 *         description: Server error
 */
stimuliRouter.get("/:id", stimulusValidator, checkValidationResult, getStimulusById);

/**
 * @swagger
 * /api/stimuli/{id}:
 *   delete:
 *     summary: Delete stimulus
 *     tags: [Stimuli]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Stimulus ID
 *     responses:
 *       200:
 *         description: Stimulus deleted successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Stimulus not found
 *       500:
 *         description: Server error
 */
stimuliRouter.delete("/:id", authMiddleware, requireResearcherOrAdmin, stimulusValidator, checkValidationResult, deleteStimulus);

/**
 * @swagger
 * /api/stimuli/{id}:
 *   put:
 *     summary: Update stimulus
 *     tags: [Stimuli]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Stimulus ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateStimulusRequest'
 *     responses:
 *       200:
 *         description: Stimulus updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Stimulus'
 *       400:
 *         description: Validation error
 *       404:
 *         description: Stimulus not found
 *       500:
 *         description: Server error
 */
stimuliRouter.put("/:id", authMiddleware, requireResearcherOrAdmin, stimulusValidator, checkValidationResult, updateStimulus);

/**
 * @swagger
 * /api/stimuli/{id}/content:
 *   get:
 *     summary: Get stimulus file content
 *     tags: [Stimuli]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Stimulus ID
 *     responses:
 *       200:
 *         description: Stimulus file content
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *           image/*:
 *             schema:
 *               type: string
 *               format: binary
 *           audio/*:
 *             schema:
 *               type: string
 *               format: binary
 *           video/*:
 *             schema:
 *               type: string
 *               format: binary
 *           text/plain:
 *             schema:
 *               type: string
 *       404:
 *         description: Stimulus or file not found
 *       500:
 *         description: Server error
 */
stimuliRouter.get("/:id/content", stimulusValidator, checkValidationResult, getStimuliFile);

export default stimuliRouter;