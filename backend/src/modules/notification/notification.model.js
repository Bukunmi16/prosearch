import mongoose from  "mongoose";

const NotificationSchema = new mongoose.Schema(
    {
      title: String,
      message: String,
      type: String,
      isRead: false,
    },{
    timestamps: true
    }
)

const Notification = mongoose.model("Notification", NotificationSchema);
export default Notification;