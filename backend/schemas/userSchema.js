import { Schema, model } from "mongoose";

//user schema

const userSchema = new Schema({
    name: { type: String, required: true, unique: true }, //username of the user
    password: { type: String, required: true }, //password of the user
    isBanned: { type: Boolean, default: false }, //whether the user is banned or not
    isVerified: { type: Boolean, default: false }, //whether the user is verified or not
    email: { type: String, required: true, unique: true }, //email of the user
    role: { type: String, enum: ['admin', 'researcher', 'user'], default: 'user' }, //role of the user, default to user for admins to approve later
    createdAt: { type: Date, default: Date.now }, //date when the user was created
    birthdate: { type: Date, required: true}, //birthdate of the user
    researcherRequest: {
        status: { type: String, enum: ['pending', 'approved', 'rejected'], default: null }, //status of researcher role request
        requestDate: { type: Date }, //date when request was made
        approvalDate: { type: Date }, //date when request was approved/rejected
        reason: { type: String }, //reason for requesting researcher role
        credentials: { type: String }, //academic or professional credentials
        reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' } //admin who reviewed the request
    },
    institution: { type: String }, //institution
    about: { type: String }, //about the user
    verificationToken: String, //verification token
    verificationExpires: Date, //verification expiration date
    refreshTokens: [{ type: String }], //refresh tokens
    passwordResetToken: String, //password reset token
    passwordResetExpires: Date //password reset expiration date
}, { timestamps: true });

export default model("User", userSchema);