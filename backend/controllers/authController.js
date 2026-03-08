import * as authService from '../services/authService.js';
import jwt from 'jsonwebtoken';

// Add this at the top to validate environment variables
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'fallback_access_secret';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret';

// Debug log to see what's happening with the environment variables
console.log('JWT Environment Variables:');
console.log('ACCESS_SECRET exists:', !!process.env.JWT_ACCESS_SECRET);
console.log('REFRESH_SECRET exists:', !!process.env.JWT_REFRESH_SECRET);

// Register user
export const register = async (req, res) => {

    try {
        const userData = req.body;
        const result = await authService.registerUser(userData);
        res.status(201).json({ message: "User registered successfully.", userId: result._id });
    } catch (error) {
        if (error.message === "Email already exists.") {
            return res.status(400).json({ message: error.message });
        }
        console.error("Error registering user:", error);
        res.status(500).json({ error: "Internal server error." });
    }
};

// Login user - modified to use HTTP-only cookies
export const login = async (req, res) => {
    
    try {
        const { email, password } = req.body;
        const user = await authService.authenticateUser(email, password);

        if (!user) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        // Generate access token using the constant
        const accessToken = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                role: user.role,
            },
            JWT_ACCESS_SECRET,
            { expiresIn: '15m' }
        );

        // Generate refresh token using the constant
        const refreshToken = jwt.sign(
            {
                userId: user._id,
            },
            JWT_REFRESH_SECRET,
            { expiresIn: '7d' }
        );

        // Store refresh token in DB
        await authService.saveRefreshToken(user._id, refreshToken);

        // Set cookies with more lenient settings for development
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 15 * 60 * 1000 // 15 minutes
        });

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/', 
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // Return user data without tokens
        res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
            }
        });
    } catch (error) {
        console.error("Error logging in user:", error);
        return res.status(401).json({ error: error.message });
    }
};

// Add refresh token endpoint
export const refreshToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        
        if (!refreshToken) {
            return res.status(401).json({ error: "Refresh token not found" });
        }
        
        // Verify refresh token using the constant
        const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
        
        // Check if token is in database
        const isValid = await authService.validateRefreshToken(decoded.userId, refreshToken);
        
        if (!isValid) {
            return res.status(401).json({ error: "Invalid refresh token" });
        }
        
        // Get user details
        const user = await authService.getUserById(decoded.userId);
        
        // Generate new access token
        const accessToken = jwt.sign(
            {
                userId: user._id,
                email: user.email,
                role: user.role,
            },
            JWT_ACCESS_SECRET,
            { expiresIn: '15m' }
        );
        
        // Set new access token as cookie with more lenient settings
        res.cookie('accessToken', accessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'strict' : 'lax',
            maxAge: 15 * 60 * 1000 // 15 minutes
        });
        
        res.status(200).json({
            message: "Token refreshed successfully",
            user: {
                id: user._id,
                email: user.email,
                role: user.role,
            }
        });
    } catch (error) {
        console.error("Error refreshing token:", error);
        return res.status(401).json({ error: "Invalid refresh token" });
    }
};

// Logout user
export const logout = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        
        // If there is a refresh token, remove it from database
        if (refreshToken) {
            try {
                const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET);
                await authService.removeRefreshToken(decoded.userId, refreshToken);
            } catch (err) {
                // Token verification failed, but still continue with cookie clearing
                console.error("Error verifying token during logout:", err);
            }
        }
        
        // Clear cookies regardless of token validity
        res.clearCookie('accessToken');
        res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
        
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.error("Error during logout:", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

// Other exports remain the same
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = await authService.getUserById(userId);
    
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    
    // Return in format expected by frontend
    res.status(200).json({
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      birthdate: user.birthdate,
      institution: user.institution,
      about: user.about,
      isVerified: user.isVerified,
      researcherRequest: user.researcherRequest
    });
  } catch (error) {
    console.error("Error getting user profile:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

//Verifying email
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;
        await authService.verifyEmail(token);
        
        res.status(200).json({ message: "Email verified successfully. You can now log in." });
    } catch (error) {
        console.error("Error verifying email:", error);
        res.status(400).json({ error: error.message || "Invalid verification token." });
    }
};

//resending verification email
export const resendVerification = async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ error: "Email is required." });
        }
        
        await authService.resendVerificationEmail(email);
        
        res.status(200).json({ message: "Verification email sent successfully." });
    } catch (error) {
        console.error("Error sending verification email:", error);
        res.status(400).json({ error: error.message || "Failed to send verification email." });
    }
};

//forgot password
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({ error: "Email is required." });
        }
        
        await authService.sendPasswordResetEmail(email);
        
        res.status(200).json({ 
            message: "✓ If an account with that email exists, a password reset link has been sent." 
        });
    } catch (error) {
        console.error("Error sending password reset email:", error);
        // Always return success message for security
        res.status(200).json({ 
            message: "✓ If an account with that email exists, a password reset link has been sent." 
        });
    }
};

//reset password
export const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;
        
        if (!password) {
            return res.status(400).json({ error: "Password is required." });
        }
        
        if (password.length < 8) {
            return res.status(400).json({ error: "Password must be at least 8 characters long." });
        }
        
        await authService.resetPasswordWithToken(token, password);
        
        res.status(200).json({ message: "Password has been reset successfully. You can now log in with your new password." });
    } catch (error) {
        console.error("Error resetting password:", error);
        res.status(400).json({ error: error.message || "Invalid or expired reset token." });
    }
};