import User from '../schemas/userSchema.js';
import Quiz from '../schemas/quizSchema.js';

//get all users
export async function getAllUsers() {
    //exclude password and researcher request details
    return await User.find().select('-password -researcherRequest');
};

//get user by id
export async function getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};

//update user
export async function requestResearcher(userId, userData) {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }
    //only allow researcher request if the user is verified
    if (!user.isVerified) {
        throw new Error('User must be verified before requesting researcher status');
    }
    
    //set up the researcher request data
    user.researcherRequest = {
        status: 'pending',
        requestDate: new Date(),
        reason: userData.reason || '',
        credentials: userData.credentials || ''
    };
    
    await user.save();
    return user;
};

//delete user
export async function deleteUser(userId) {
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};

//get quizzes by user id
export async function getQuizzesByUserId(userId) {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }
    const quizzes = await Quiz.find({ author: userId })
        .populate("questions")
        .sort({ createdAt: -1 });
    return quizzes;
};

//review researcher request
export async function reviewResearcherRequest(userId, adminId, approved) {
    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }
    
    if (!user.researcherRequest || user.researcherRequest.status !== 'pending') {
        throw new Error('No pending researcher request found');
    }
    
    // Update the researcher request status
    user.researcherRequest.status = approved ? 'approved' : 'rejected';
    user.researcherRequest.approvalDate = new Date();
    user.researcherRequest.reviewedBy = adminId;
    
    // If approved, update user role
    if (approved) {
        user.role = 'researcher';
    }
    
    await user.save();
    return user;
};

//get all pending researcher requests
export async function getPendingResearcherRequests() {
    return await User.find({
        'researcherRequest.status': 'pending'
    }).select('-password');
};