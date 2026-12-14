// Import Mongoose
const mongoose = require("mongoose");

// Import bcryptjs
const bcrypt = require("bcryptjs");

// Create User Schema
const userSchema = new mongoose.Schema({

  // User full name
  name: {
    type: String,
    required: true,
    trim: true
  },

  // User email
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  // User password
  password: {
    type: String,
    required: true,
    minlength: 6
  },

  // User profile image
  profileImage: {
    type: String,
    default: ""
  },

  // User travel style
  travelStyle: {
    type: String,
    default: "Adventure"
  },

  // User budget preference
  budget: {
    type: String,
    default: "Moderate"
  },

  // User role
  role: {
    type: String,
    enum: ["user", "admin"],
    default: "user"
  }

}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre("save", async function () {

  // Check whether password was changed
  if (!this.isModified("password")) {
    return;
  }

  // Hash password
  this.password = await bcrypt.hash(this.password, 10);

});

// Compare entered password with hashed password
userSchema.methods.comparePassword = async function (enteredPassword) {

  return await bcrypt.compare(enteredPassword, this.password);

};

// Create User Model
const User = mongoose.model("User", userSchema);

// Export User Model
module.exports = User;