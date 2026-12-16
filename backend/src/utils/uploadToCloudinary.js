import cloudinary from "../config/cloudinary.js";
import AppError from "./AppError.js";

const uploadToCloudinary = (
  file,
  {
    folder,
    resourceType,
    deliveryType = "upload",
  }
) => {
  return new Promise((resolve, reject) => {
    if (!file) {
      return reject(new AppError("No file provided", 400));
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        type: deliveryType,
      },
      (error, result) => {
        if (error) {
          return reject(error);
        }

        resolve({
          url: deliveryType === "upload"
            ? result.secure_url
            : undefined,
          publicId: result.public_id,
          format: result.format,
          resourceType: result.resource_type,
          deliveryType,
          originalName: file.originalname,
        });
      }
    );

    uploadStream.end(file.buffer);
  });
};

export default uploadToCloudinary;
