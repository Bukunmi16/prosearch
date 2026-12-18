
import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      default: null,
    },
    publicId: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

const organisationSchema = new mongoose.Schema(
  {
    organisationName: {
      type: String,
      required: true,
      trim: true,
    },

    organisationType: {
      type: String,
      required: true,
      enum: [
        "hospital",
        "clinic",
        "laboratory",
        "pharmacy",
        "diagnostic-centre",
        "research-centre",
        "other",
      ],
    },

    otherOrganisationType: {
      type: String,
      trim: true,
      default: null,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    state: {
      type: String,
      required: true,
      trim: true,
    },

    country: {
      type: String,
      required: true,
      trim: true,
      default: "Nigeria",
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    profilePicture: {
      type: imageSchema,
      default: () => ({}),
    },

    coverImage: {
      type: imageSchema,
      default: () => ({}),
    },

    refreshTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },

    isActive: {
      type: Boolean,
      default: true,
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
    
    rejectionReason: {
      type: String,
      trim: true,
      default: null,
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },

  {
    timestamps: true,
  }
);

const Organisation = mongoose.model(
  "Organisation",
  organisationSchema
);

export default Organisation;
