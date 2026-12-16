import cloudinary from "../config/cloudinary.js";

const deleteFromCloudinary = async (file) => {
  if (!file?.publicId) return;

  return cloudinary.uploader.destroy(file.publicId, {
    resource_type: file.resourceType,
    type: file.deliveryType,
    invalidate: true,
  });
};

export default deleteFromCloudinary;
