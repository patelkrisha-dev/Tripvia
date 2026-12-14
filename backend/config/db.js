
// Import Mongoose
const mongoose = require("mongoose");

// Database connection function
const connectDB = async () => {
  try {
    // Connect to MongoDB Atlas
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Connected Successfully!");

  } catch (error) {
    console.log("MongoDB Connection Failed:", error.message);

    process.exit(1);
  }
};

// Export database connection function
module.exports = connectDB;
