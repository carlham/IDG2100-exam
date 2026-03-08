//https://github.com/idg2100-2025/idg2100-2025-o2-carl Carl with modifications

import { Schema, model } from "mongoose";

const SessionSchema = new Schema({
    quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true },
    demographic: {
        gender: { type: String },
        ageGroup: { type: String },
        aiFamiliarity: { type: String }
    },
    deviceType: { type: String },
    status: { type: String, default: "incomplete" },
    answers: [{
        questionId: { type: String },
        choice: { type: String },
        timeTaken: { type: Number },
        correct: { type: Boolean }
    }],
    score: { type: Number },
    percentile: { type: Number }
}, { timestamps: true });

export default model("Session", SessionSchema);