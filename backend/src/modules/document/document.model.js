import mongoose from "mongoose";

const DocumentSchema = new mongoose.Schema({
      owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        // required: true
      },
      type: {
        type: String,
        enum: ["cv", "qualification", "license", "hospital"]
      },
      title: String,
      documentImage: {
        url: {
          type: String,
          trim: true,
        },
        publicId: {
          type: String,
          trim: true,
        },
    },
      verificationStatus: {
        type: String,
        enum: ["pending", "approved", "rejected"]
      },
      reviewedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
      reviewComment: String
    },{
    timestamps: true
}
)

const Document = mongoose.model("Document", DocumentSchema);

export default Document;