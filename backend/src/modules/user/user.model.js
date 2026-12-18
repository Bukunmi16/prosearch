import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    profilePicture: {
      url: {
        type: String,
        trim: true,
      },
      publicId: { 
        type: String,
        trim: true,
      },
    },    

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
    
    refreshTokenHash: {
      type: String,
      default: null,
      select: false,
    },
    
    role: {
      type: String,
      enum: ["user", "admin"],
      required: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    deactivationReason: {
      type: String,
      trim: true,
      default: null,
    },
    
    deactivatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    
    deactivatedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;