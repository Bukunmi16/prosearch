import mongoose from "mongoose";

const ApplicationSchema = new mongoose.Schema(
    {
        professional: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "ProfessionalProfile",
          required: true
        },
        job: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Job",
          required: true
        },
        coverLetter: String,
        status: {
          type: String,
          enum: [
          "applied",
          "under_review",
          "shortlisted",
          "interview",
          "hired",
          "rejected"
        ]
      }
    },{
        timestamps: true
    }
)
const Application = mongoose.model("Application", ApplicationSchema);

export default Application;
