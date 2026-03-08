import nodemailer from 'nodemailer';
import crypto from 'crypto';

//creating a reusable transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

//random verification token
export const generateVerificationToken = () => {
    return crypto.randomBytes(32).toString('hex')
};

//actually sending the verificantion email to the user
export const sendVerificationEmail = async (email, name, token) => {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
    
    console.log("Generated verification URL:", verificationUrl);
    
    //email content
    const mailOptions = {
        from: `"AI Literacy App" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Verify your email address`,
        html: 
        `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Welcome to the AI Literacy Platform, ${name}!</h2>
                <p>Thank you for registering. To complete your registration, please verify your email address by clicking the button below:</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${verificationUrl}" style="background-color: #4CAF50; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
                        Verify Email Address
                    </a>
                </div>
                
                <p>This verification link will expire in 15 minutes.</p>
                
                <p>If you didn't create an account, you can safely ignore this email.</p>
                
                <p>Best regards,<br>The AI Literacy Team</p>
            </div>
        `
    };
    return transporter.sendMail(mailOptions);
};

export const sendQuizResultsEmail = async (email, resultsData) => {
    //format the results for email
    const correctAnswers = resultsData.correctAnswers;
    const totalQuestions = resultsData.totalQuestions;
    const percentageScore = resultsData.percentageScore;
    const performanceRelativeAll = resultsData.performanceRelativeAll;
    const performanceRelativeCategory = resultsData.performanceRelativeCategory;
    const demographic = resultsData.demographic;

    //email content
    const mailOptions = {
        from: `"AI Literacy App" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Your AI Literacy Quiz Results`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Your Quiz Results</h2>
                
                <div style="background-color: #f4f4f4; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3>Summary</h3>
                    <p>You answered <strong>${correctAnswers}</strong> out of <strong>${totalQuestions}</strong> questions correctly.</p>
                    <p>Your score: <strong>${percentageScore}%</strong></p>
                </div>

                <div style="background-color: #f4f4f4; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3>How you compare to others</h3>
                    <p><strong>Overall:</strong> ${performanceRelativeAll}</p>
                    <p><strong>In Your Demographic Group:</strong> ${performanceRelativeCategory}</p>
                </div>

                <div style="background-color: #f4f4f4; padding: 20px; border-radius: 8px; margin: 20px 0;">
                    <h3>Your Demographic Information</h3>
                    <p><strong>Age Group:</strong> ${demographic.ageGroup}</p>
                    <p><strong>Gender:</strong> ${demographic.gender}</p>
                    <p><strong>AI Familiarity:</strong> ${demographic.aiFamiliarity}</p>
                </div>
                
                <p>Thank you for participating in our AI literacy research.</p>
            </div>
        `
    };
    
    return transporter.sendMail(mailOptions);
};

export const sendPasswordResetEmail = async (email, name, token) => {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
    
    console.log("Generated password reset URL:", resetUrl);
    
    //email content
    const mailOptions = {
        from: `"AI Literacy App" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Reset your password`,
        html: 
        `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Hello ${name},</h2>
                <p>We received a request to reset your password. You can do so by clicking the button below:</p>
                
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 12px 20px; text-decoration: none; border-radius: 4px; font-weight: bold;">
                        Reset Password
                    </a>
                </div>
                
                <p>If you didn't request a password reset, you can ignore this email.</p>
                
                <p>Best regards,<br>The AI Literacy Team</p>
            </div>
        `
    };
    
    return transporter.sendMail(mailOptions);
}