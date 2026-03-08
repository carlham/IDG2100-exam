export const requireRole = (requiredRoles) => {
    //ensure requiredRoles is always an array
    const roles = Array.isArray(requiredRoles) ? requiredRoles : [requiredRoles];
    
    return (req, res, next) => {
        try {
            //check if user is authenticated (should be set by authMiddleware)
            if (!req.user) {
                return res.status(401).json({ error: "Authentication required" });
            }
            
            //check if user has one of the required roles
            if (!roles.includes(req.user.role)) {
                return res.status(403).json({ 
                    error: `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}` 
                });
            }
            
            //user has the required role, proceed
            next();
        } catch (error) {
            console.error("Error in role middleware:", error);
            return res.status(500).json({ error: "Internal server error" });
        }
    };
};

//convenience middleware for specific roles
export const requireAdmin = requireRole('admin');
export const requireResearcher = requireRole('researcher');
export const requireResearcherOrAdmin = requireRole(['researcher', 'admin']);
