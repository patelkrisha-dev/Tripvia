
// Import JWT
const jwt = require("jsonwebtoken");

// Import User Model
const User = require("../models/user");

// Authentication Middleware
const protect = async (req, res, next) => {
  try {
    // Get token from request header
    const authHeader = req.headers.authorization;

    // Check whether token exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first."
      });
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    // Verify token
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Find user in MongoDB
    const user = await User.findById(decoded.id).select("-password");

    // Check whether user exists
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User account not found. Please login again."
      });
    }

    // Store user information
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role
    };

    // Continue to next function
    next();

  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token."
    });
  }
};

// Export middleware
module.exports = protect;
