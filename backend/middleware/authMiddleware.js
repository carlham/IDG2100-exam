import jwt from "jsonwebtoken";

// Use a consistent secret definition approach
const JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'fallback_access_secret';

export default (req, res, next) => {
    try {
        // Debug the cookies to see what's being sent
        console.log("Cookies received:", req.cookies);
        
        // Get token from cookie
        const accessToken = req.cookies.accessToken;
        
        if (!accessToken) {
            console.log("No access token found in cookies");
            return res.status(401).json({ error: "Unauthorized - No token provided" });
        }
        
        // Debug the token being verified
        console.log("Verifying token:", accessToken.substring(0, 20) + "...");
        
        // Verify using the ACCESS secret
        const decoded = jwt.verify(accessToken, JWT_ACCESS_SECRET);
        console.log("Token verified successfully, user:", decoded);
        
        // Add the decoded user data to the request object
        req.user = decoded;
        
        // Continue to next middleware/route handler
        next();
    } catch (error) {
        console.error("Error verifying token:", error);
        return res.status(401).json({ error: "Unauthorized - Invalid token" });
    }
};