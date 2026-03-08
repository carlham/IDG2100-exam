import User from "../schemas/userSchema.js";
import crypto from "crypto";
import { generateVerificationToken, sendVerificationEmail, sendPasswordResetEmail as emailPasswordReset } from "./emailService.js";

//enerates a cryptographically secure random salt
const generateSalt = () => {
    return crypto.randomBytes(16).toString("hex"); // A random 16-byte hex string to use as salt
};

/*
    Hashes the password using PBKDF2 with the provided salt
    PBKDF2 is a key derivation function that applies a pseudorandom function
    The hashing algorithm is SHA-512, and it uses 1000 iterations
*/ 
const hashPassword = (password, salt) => {
    // Perform 1000 iterations of SHA-512 hashing, producing a 64-byte key
    return crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
};

//registering a new user
export async function registerUser(userData) {
    //check if user with this email already exists
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
        throw new Error("Email already exists.");
    }
    //generating salt and hash password
    const salt = generateSalt();
    const hashedPassword = hashPassword(userData.password, salt);

    //generating verification token and set expiration (15 minutes)
    const verificationToken = generateVerificationToken();
    const verificationExpires = new Date();
    verificationExpires.setMinutes(verificationExpires.getMinutes() + 15);

    //creating a new user instance with a hashed password
    //salt:hash format
    const user = new User({
        name: userData.name,
        email: userData.email,
        password: `${salt}:${hashedPassword}`,
        birthdate: userData.birthdate,
        institution: userData.institution,
        about: userData.about,
        isVerified: false,
        verificationToken: verificationToken,
        verificationExpires: verificationExpires
    });
    //save user to db
    await user.save();

    // Send verification email
    await sendVerificationEmail(user.email, user.name, verificationToken);

    return user;
}

//authenticating user
export async function authenticateUser(email, password) {
    //findging user by email
    const user = await User.findOne({ email});
    if (!user) {
        throw new Error("Inavlid email or password.");
    }
    //check if banned
    if (user.isBanned) {
        throw new Error("Your account has been banned. Please contact administration for more info.");
    }
    //splitting the password into salt and hash
    const [salt, storedHash] = user.password.split(":");
    //hashing the input password with the stored salt
    const inputHash = hashPassword(password, salt);

    //comparing the input hash with the stored hash
    if (inputHash !== storedHash) {
        throw new Error("Invalid email or password.");
    }

    //checking if user is verified
    if (!user.isVerified) {
        throw new Error("Please verify your email address before logging in.");
    }

    return user;
}

//verify user email
export async function verifyEmail(token) {
    //find user with the verification token
    const user = await User.findOne({
        verificationToken: token,
        verificationExpires: { $gt: new Date() } //checking if token has not expired
    });
    
    if (!user) {
        throw new Error("Invalid or expired verification token.");
    }
    
    //updating user verification status
    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationExpires = undefined;
    
    await user.save();
    return user;
}

//resending verification email
export async function resendVerificationEmail(email) {
    const user = await User.findOne({ email });
    
    if (!user) {
        throw new Error("User not found.");
    }
    
    if (user.isVerified) {
        throw new Error("User is already verified.");
    }
    
    //generating new verification token and set expiration
    const verificationToken = generateVerificationToken();
    const verificationExpires = new Date();
    verificationExpires.setMinutes(verificationExpires.getMinutes() + 15);
    
    //updating user with new token and expiration
    user.verificationToken = verificationToken;
    user.verificationExpires = verificationExpires;
    await user.save();
    
    //sending verification email
    await sendVerificationEmail(user.email, user.name, verificationToken);
    
    return true;
}

export async function getUserById(userId) {
  try {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }
    return user;
  } catch (error) {
    console.error(`Error finding user with ID ${userId}:`, error);
    throw error;
  }
}

//verify a user's account
export async function verifyUserAccount(userId) {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }
    
    user.isVerified = true;
    await user.save();
    return user;
}

// Save refresh token to user document
export async function saveRefreshToken(userId, refreshToken) {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error("User not found");
    }
    
    // Initialize refreshTokens array if it doesn't exist
    if (!user.refreshTokens) {
        user.refreshTokens = [];
    }
    
    // Add new refresh token to array
    user.refreshTokens.push(refreshToken);
    
    // Limit stored tokens to prevent database bloat (optional)
    if (user.refreshTokens.length > 5) {
        user.refreshTokens.shift(); // Remove oldest token
    }
    
    await user.save();
}

// Validate that a refresh token exists for user
export async function validateRefreshToken(userId, refreshToken) {
    const user = await User.findById(userId);
    if (!user || !user.refreshTokens) {
        return false;
    }
    
    return user.refreshTokens.includes(refreshToken);
}

// Remove refresh token (for logout)
export async function removeRefreshToken(userId, refreshToken) {
    const user = await User.findById(userId);
    if (!user || !user.refreshTokens) {
        return;
    }
    
    user.refreshTokens = user.refreshTokens.filter(token => token !== refreshToken);
    await user.save();
}

//send password reset email
export async function sendPasswordResetEmail(email) {
    const user = await User.findOne({ email });
    
    if (!user) {
        // Don't reveal if user exists for security
        return true;
    }
    
    //generating reset token and set expiration (1 hour)
    const resetToken = generateVerificationToken();
    const resetExpires = new Date();
    resetExpires.setHours(resetExpires.getHours() + 1);
    
    //updating user with reset token and expiration
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = resetExpires;
    await user.save();
    
    //sending password reset email - using the imported function with alias
    await emailPasswordReset(user.email, user.name, resetToken);
    
    return true;
}

//reset password with token
export async function resetPasswordWithToken(token, newPassword) {
    //find user with the reset token
    const user = await User.findOne({
        passwordResetToken: token,
        passwordResetExpires: { $gt: new Date() } //checking if token has not expired
    });
    
    if (!user) {
        throw new Error("Invalid or expired reset token.");
    }
    
    //generating salt and hash new password
    const salt = generateSalt();
    const hashedPassword = hashPassword(newPassword, salt);
    
    //updating user password and clear reset token
    user.password = `${salt}:${hashedPassword}`;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    
    await user.save();
    return user;
}