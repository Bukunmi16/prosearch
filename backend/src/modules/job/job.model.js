import mongoose from "mongoose";

const JobSchema = new mongoose.Schema(
    {
      hospital: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hospital",
        required: true
      },
      title: String,
      jobImage: {
      url: {
        type: String,
        trim: true,
      },
      publicId: {
        type: String,
        trim: true,
      },
    },
      profession: String,
      specialization: String,
      description: String,
      requirements: [String],
      location: String,
      employmentType: String,
      deadline: Date,
      status: {
        type: String,
        enum: ["draft", "published", "closed"]
      }
    }, {
    timestamps: true
}
)

const Job = mongoose.model("Job", JobSchema);

export default Job;