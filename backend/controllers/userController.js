import User from '../schemas/userSchema.js';

import * as userService from "../services/userService.js";

//GET all users
export const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    console.error("Error getting users:", error);
    next(error);
  }
};

//GET a user by ID
export const getUserById = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const user = await userService.getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error("Error getting user by ID:", error);
    next(error);
  }
};

//request researcher role
export const requestResearcher = async (req, res, next) => {
  try {
    //use the authenticated user's ID instead of a parameter
    const userId = req.user.userId;
    const userData = {
      reason: req.body.reason,
      credentials: req.body.credentials
    };

    const updatedUser = await userService.requestResearcher(userId, userData);
    
    res.status(200).json({
      message: "Researcher role requested successfully. Your request is pending approval.",
      request: {
        status: updatedUser.researcherRequest.status,
        requestDate: updatedUser.researcherRequest.requestDate
      }
    });
  } catch (error) {
    console.error("Error requesting researcher role:", error);
    if (error.message === 'User must be verified before requesting researcher status') {
      return res.status(403).json({ error: error.message });
    }
    next(error);
  }
};

//DELETE a user by ID (admin function)
export const deleteUser = async (req, res, next) => {
  try {
    const userId = req.params.id;

    const deletedUser = await userService.deleteUser(userId);
    if (!deletedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error deleting user:", error);
    next(error);
  }
};

//DELETE current authenticated user account
export const deleteCurrentUser = async (req, res, next) => {
  try {
    const userId = req.user.userId; //get user ID from authentication middleware

    const deletedUser = await userService.deleteUser(userId);
    if (!deletedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    //clear authentication cookies when user deletes their account
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken', { path: '/api/auth/refresh' });

    res.status(200).json({ message: "Account deleted successfully" });
  } catch (error) {
    console.error("Error deleting user account:", error);
    next(error);
  }
};

//GET quizzes by user ID
export const getQuizByUserId = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const quizzes = await userService.getQuizzesByUserId(userId);
    if (!quizzes) {
      return res.status(404).json({ error: "No quizzes found for this user" });
    }
    res.status(200).json(quizzes);
  } catch (error) {
    console.error("Error getting quizzes by user ID:", error);
    next(error);
  }
};

//get all pending researcher role requests - admin only
export const getPendingResearcherRequests = async (req, res, next) => {
  try {
    //check if the user is an admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: "Access denied. Admin role required." });
    }
    
    const pendingRequests = await userService.getPendingResearcherRequests();
    res.status(200).json(pendingRequests);
  } catch (error) {
    console.error("Error getting pending researcher requests:", error);
    next(error);
  }
};

//Review researcher role request - Admin only
export const reviewResearcherRequest = async (req, res, next) => {
  try {
    //check if the user is an admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: "Access denied. Admin role required." });
    }
    
    const { userId } = req.params;
    const { approved } = req.body;
    
    if (typeof approved !== 'boolean') {
      return res.status(400).json({ error: "The 'approved' field must be a boolean" });
    }
    
    const adminId = req.user.userId;
    const updatedUser = await userService.reviewResearcherRequest(userId, adminId, approved);
    
    res.status(200).json({
      message: approved ? "Researcher role request approved" : "Researcher role request rejected",
      user: {
        id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        institution: updatedUser.institution,
        researcherRequest: updatedUser.researcherRequest
      }
    });
  } catch (error) {
    console.error("Error reviewing researcher request:", error);
    if (error.message === 'No pending researcher request found') {
      return res.status(400).json({ error: error.message });
    } else if (error.message === 'User not found') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
};

//RESET password
export const resetPassword = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const newPassword = req.body.password;

    const updatedUser = await userService.resetPassword(userId, newPassword);
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.status(200).json(updatedUser);
  } catch (error) {
    console.error("Error resetting password:", error);
    next(error);
  }
};

// Get details for a specific educator by ID
export const getEducatorDetails = async (req, res, next) => {
  try {
    const { educatorId } = req.params;
    
    // Find the user with researcher role and the specified ID
    const educator = await User.findOne({ 
      _id: educatorId, 
      role: 'researcher' 
    }).select('name email institution about');
    
    // If no educator is found, return 404
    if (!educator) {
      return res.status(404).json({ error: "Educator not found" });
    }
    
    // Return the educator details
    res.status(200).json({
      id: educator._id,
      name: educator.name,
      email: educator.email,
      institution: educator.institution || "Institution not specified",
      about: educator.about || "No biography available",
      // You can add additional fields as needed
    });
  } catch (error) {
    console.error("Error fetching educator details:", error);
    next(error);
  }
};

// Also make sure this function exists in the file
export const getEducators = async (req, res, next) => {
  try {
    // Find all users with researcher role
    const educators = await User.find({ role: 'researcher' })
      .select('name email institution about');
    
    // Map the results to a more friendly format
    const formattedEducators = educators.map(educator => ({
      id: educator._id,
      name: educator.name,
      email: educator.email,
      institution: educator.institution || "Institution not specified",
      about: educator.about || "No biography available"
    }));
    
    res.status(200).json(formattedEducators);
  } catch (error) {
    console.error("Error fetching educators:", error);
    next(error);
  }
};