import User from "../schemas/userSchema.js";
import Session from "../schemas/sessionSchema.js";
import Quiz from "../schemas/quizSchema.js";

//searching users by name or email
export const searchUsers = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.trim() === '') {
            return res.status(400).json({ error: "A search query is required"});
        }

        const users = await User.find({
            $or:  [
                {name: { $regex: q, $options: 'i'}},
                { email: { $regex: q, $options: 'i'}}
            ]
        }).select('-password -verificationToken -verificationExpires')
        res.status(200).json(users)
    } catch (error) {
        console.error("Error searching users:", error);
        res.status(500).json({ error: "Internal server error"})
    }
};

export const banUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { isBanned } = req.body;
        
        console.log("Ban request:", { userId, isBanned, body: req.body });

        if (typeof isBanned !== 'boolean') {
            console.log("Invalid isBanned type:", typeof isBanned, isBanned);
            return res.status(400).json({ error: "The isBanned field isnt a boolean!"})
        }

        const user = await User.findById(userId);

        if (!user) {
            console.log("User not found:", userId);
            return res.status(404).json({ error: "This user doesnt exist"})
        }

        console.log("User before update:", user.name, "Ban status:", user.isBanned);
        user.isBanned = isBanned;
        console.log("Setting ban status to:", isBanned);
        
        const savedUser = await user.save();
        console.log("User after update:", savedUser.name, "Ban status:", savedUser.isBanned);

        res.status(200).json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isBanned: user.isBanned
        });
    } catch (error) {
        console.error("Error updating user ban status:", error);
        res.status(500).json({ error: "Internal server error"});
    }
};

//gettting platform analytics
export const fetchPlatformAnalytics = async (req, res) => {
    try {
        const now = new Date();
        const oneWeekAgo = new Date(now);
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

        console.log('Fetching analytics from:', oneWeekAgo, 'to:', now);

        // Get all sessions for debugging
        const allSessions = await Session.find().limit(10);
        console.log('Sample sessions:', allSessions.map(s => ({ 
            id: s._id, 
            createdAt: s.createdAt,
            status: s.status 
        })));

        // Daily sessions (more flexible date handling)
        const dailyVisitors = await Session.aggregate([
            { 
                $match: { 
                    createdAt: { 
                        $gte: oneWeekAgo,
                        $lte: now 
                    }
                }
            },
            { 
                $group: {
                    _id: { 
                        $dateToString: { 
                            format: "%Y-%m-%d", 
                            date: "$createdAt",
                            timezone: "UTC"
                        }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        console.log('Daily visitors result:', dailyVisitors);

        // Quiz statistics
        const totalQuizzes = await Quiz.countDocuments();
        const quizzesCreatedLastWeek = await Quiz.countDocuments({
            createdAt: { $gte: oneWeekAgo }
        });
        const publishedQuizzes = await Quiz.countDocuments({ isPublished: true });
        const publishedLastWeek = await Quiz.countDocuments({
            isPublished: true,
            publishedAt: { $gte: oneWeekAgo }
        });

        // Platform load by hour (last 24 hours for better visibility)
        const oneDayAgo = new Date(now);
        oneDayAgo.setDate(oneDayAgo.getDate() - 1);

        const hourlyLoad = await Session.aggregate([
            { 
                $match: { 
                    createdAt: { 
                        $gte: oneDayAgo,
                        $lte: now 
                    }
                }
            },
            { 
                $group: {
                    _id: { 
                        $dateToString: { 
                            format: "%H:00", 
                            date: "$createdAt",
                            timezone: "UTC"
                        }
                    },
                    requests: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        console.log('Hourly load result:', hourlyLoad);

        const response = {
            visitors: {
                daily: dailyVisitors.map(day => ({
                    date: day._id,
                    count: day.count
                }))
            },
            quizzes: {
                total: totalQuizzes,
                created: {
                    total: totalQuizzes,
                    lastWeek: quizzesCreatedLastWeek
                },
                published: {
                    total: publishedQuizzes,
                    lastWeek: publishedLastWeek 
                }
            },
            platformLoad: {
                hourly: hourlyLoad.map(hour => ({ 
                    hour: hour._id,
                    requests: hour.requests
                }))
            }
        };

        console.log('Final analytics response:', response);
        res.status(200).json(response);
    } catch (error) {
        console.error("Error fetching platform analytics:", error);
        res.status(500).json({ error: "Internal server error", details: error.message });
    }
};