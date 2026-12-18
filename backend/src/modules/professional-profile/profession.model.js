import mongoose from "mongoose";

const fileSchema = new mongoose.Schema(
  {
    url: String, // Used for public profile pictures
    publicId: String,
    format: String,
    resourceType: String,
    deliveryType: String,
    originalName: String,
  },
  { _id: false }
);

const ProfessionalProfileSchema = new mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
      },
      profilePicture: fileSchema,
      profession: String, // Doctor, Pharmacist, etc.
      specialization: String,
      phone: String,
      location: String,
      bio: String,
      cv: fileSchema, // Used for CV uploads
      qualifications: [{
        title: String,
        institution: String,
        year: Number,
        certificate: fileSchema,
      }],
      experience: [{
        organisation: String,
        position: String,
        years: Number
      }],
      licenseNumber: String,
      verificationStatus: {
        type: String,
        enum: ["pending", "verified", "rejected"]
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
    },{
    timestamps: true
    }
)   
const ProfessionalProfile = mongoose.model("ProfessionalProfile", ProfessionalProfileSchema);

export default ProfessionalProfile;