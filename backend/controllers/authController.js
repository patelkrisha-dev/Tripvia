
// Import User Model
const User = require("../models/user");

// Import JWT
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (userId) => {

  // Check JWT secret
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }

  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

};

// REGISTER USER
const registerUser = async (req, res) => {

  try {

    const { name, email, password } = req.body;

    // Check required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter valid name, email and password."
      });
    }

    // Clean input
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    // Validate name
    if (cleanName.length > 80) {
      return res.status(400).json({
        success: false,
        message: "Name cannot exceed 80 characters."
      });
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address."
      });
    }

    // Validate password
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 6 characters."
      });
    }

    // Check existing user
    const existingUser = await User.findOne({
      email: cleanEmail
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already registered."
      });
    }

    // Create new user
    const user = await User.create({
      name: cleanName,
      email: cleanEmail,
      password
    });

    // Generate token
    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Registration successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        travelStyle: user.travelStyle,
        budget: user.budget
      }
    });

  } catch (error) {

    console.error("Registration error:", error);

    // Handle duplicate email
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Email already registered."
      });
    }

    res.status(500).json({
      success: false,
      message: "Unable to register. Please try again later."
    });

  }

};


// LOGIN USER
const loginUser = async (req, res) => {

  try {

    const { email, password } = req.body;

    // Check required fields
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter email and password."
      });
    }

    // Normalize email
    const cleanEmail = email.trim().toLowerCase();

    // Find user
    const user = await User.findOne({
      email: cleanEmail
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Compare password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password."
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        travelStyle: user.travelStyle,
        budget: user.budget
      }
    });

  } catch (error) {

    console.error("Login error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to login. Please try again later."
    });

  }

};


// UPDATE USER SETTINGS
const updateUserSettings = async (req, res) => {

  try {

    const { name, travelStyle, budget } = req.body;

    // Find logged-in user
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    // Validate name if provided
    if (name !== undefined) {

      if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 80
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid name."
        });
      }

      user.name = name.trim();

    }

    // Validate travel style if provided
    if (travelStyle !== undefined) {

      if (
        typeof travelStyle !== "string" ||
        !travelStyle.trim() ||
        travelStyle.trim().length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid travel style."
        });
      }

      user.travelStyle = travelStyle.trim();

    }

    // Validate budget if provided
    if (budget !== undefined) {

      if (
        typeof budget !== "string" ||
        !budget.trim() ||
        budget.trim().length > 50
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid budget preference."
        });
      }

      user.budget = budget.trim();

    }

    // Save changes
    await user.save();

    res.status(200).json({
      success: true,
      message: "Settings updated successfully!",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        travelStyle: user.travelStyle,
        budget: user.budget
      }
    });

  } catch (error) {

    console.error("Settings update error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update settings. Please try again later."
    });

  }

};


// Export functions
module.exports = {
  registerUser,
  loginUser,
  updateUserSettings
};
